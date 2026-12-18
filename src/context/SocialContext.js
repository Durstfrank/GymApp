import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const SocialContext = createContext(null);

export function SocialProvider({ children }) {
  const { session } = useAuth();
  const userId = session?.user?.id;
  const [myLikes, setMyLikes] = useState(new Set());
  const [myFollows, setMyFollows] = useState(new Set());
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (!userId) {
      setMyLikes(new Set());
      setMyFollows(new Set());
      return;
    }
    const [likesResult, followsResult] = await Promise.all([
      supabase.from('likes').select('post_id').eq('user_id', userId),
      supabase.from('follows').select('following_id').eq('follower_id', userId),
    ]);
    const queryError = likesResult.error || followsResult.error;
    if (queryError) throw queryError;
    setMyLikes(new Set(likesResult.data.map((row) => row.post_id)));
    setMyFollows(new Set(followsResult.data.map((row) => row.following_id)));
    setError('');
  }, [userId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      reload().catch((loadError) => setError(loadError.message));
    }, 0);
    return () => clearTimeout(timer);
  }, [reload]);

  const toggleLike = useCallback(async (postId) => {
    if (!userId) throw new Error('Connectez-vous pour aimer une publication.');
    const wasLiked = myLikes.has(postId);
    setMyLikes((current) => {
      const next = new Set(current);
      if (wasLiked) next.delete(postId);
      else next.add(postId);
      return next;
    });
    const result = wasLiked
      ? await supabase.from('likes').delete().eq('post_id', postId).eq('user_id', userId)
      : await supabase.from('likes').insert({ post_id: postId, user_id: userId });
    if (result.error) {
      setMyLikes((current) => {
        const next = new Set(current);
        if (wasLiked) next.add(postId);
        else next.delete(postId);
        return next;
      });
      throw result.error;
    }
    return !wasLiked;
  }, [myLikes, userId]);

  const toggleFollow = useCallback(async (targetId) => {
    if (!userId) throw new Error('Connectez-vous pour suivre ce profil.');
    const wasFollowing = myFollows.has(targetId);
    setMyFollows((current) => {
      const next = new Set(current);
      if (wasFollowing) next.delete(targetId);
      else next.add(targetId);
      return next;
    });
    const result = wasFollowing
      ? await supabase.from('follows').delete().eq('follower_id', userId).eq('following_id', targetId)
      : await supabase.from('follows').insert({ follower_id: userId, following_id: targetId });
    if (result.error) {
      setMyFollows((current) => {
        const next = new Set(current);
        if (wasFollowing) next.add(targetId);
        else next.delete(targetId);
        return next;
      });
      throw result.error;
    }
    return !wasFollowing;
  }, [myFollows, userId]);

  const getFollowersCount = useCallback(async (targetId) => {
    const { count, error: queryError } = await supabase.from('follows')
      .select('*', { count: 'exact', head: true }).eq('following_id', targetId);
    if (queryError) throw queryError;
    return count || 0;
  }, []);

  const getFollowingCount = useCallback(async (targetId) => {
    const { count, error: queryError } = await supabase.from('follows')
      .select('*', { count: 'exact', head: true }).eq('follower_id', targetId);
    if (queryError) throw queryError;
    return count || 0;
  }, []);

  const value = useMemo(() => ({
    myLikes, myFollows, error, reload, toggleLike, toggleFollow, getFollowersCount, getFollowingCount,
  }), [myLikes, myFollows, error, reload, toggleLike, toggleFollow, getFollowersCount, getFollowingCount]);

  return <SocialContext.Provider value={value}>{children}</SocialContext.Provider>;
}

export function useSocial() {
  const value = useContext(SocialContext);
  if (!value) throw new Error('useSocial must be used inside SocialProvider.');
  return value;
}
