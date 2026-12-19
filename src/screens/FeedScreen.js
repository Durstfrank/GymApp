import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Share, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import StoryBar from '../components/StoryBar';
import { Avatar, Card, colors, ErrorText, formatCount, formatRelative, Heading, Loading, MediaImage, Screen } from '../components/ui';
import { useSocial } from '../context/SocialContext';
import { useNotifications } from '../context/NotificationsContext';
import { resolveMediaUrl } from '../lib/mediaStorage';

export default function FeedScreen() {
  const navigation = useNavigation();
  const { myLikes, toggleLike } = useSocial();
  const { unread } = useNotifications();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadFeed = useCallback(async () => {
    const { data, error: queryError } = await supabase.rpc('get_personalized_feed', { limit_count: 30 });
    if (queryError) throw queryError;
    setPosts(data || []);
    setError('');
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadFeed().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [loadFeed]);

  const refresh = async () => {
    setRefreshing(true);
    try { await loadFeed(); } catch (loadError) { setError(loadError.message); }
    finally { setRefreshing(false); }
  };

  const like = async (post) => {
    const wasLiked = myLikes.has(post.id);
    setPosts((current) => current.map((row) => row.id === post.id
      ? { ...row, likes_count: Math.max(0, Number(row.likes_count || 0) + (wasLiked ? -1 : 1)) }
      : row));
    try {
      await toggleLike(post.id);
    } catch (likeError) {
      setPosts((current) => current.map((row) => row.id === post.id
        ? { ...row, likes_count: Math.max(0, Number(row.likes_count || 0) + (wasLiked ? 1 : -1)) }
        : row));
      setError(likeError.message);
    }
  };
  const sharePost = async (post) => {
    try {
      const photoUrl = post.photo_url ? await resolveMediaUrl(post.photo_url) : '';
      await Share.share({ message: `${post.caption || 'Axia'} ${photoUrl}`.trim() });
    } catch (shareError) {
      setError(shareError.message);
    }
  };


  const renderPost = ({ item }) => {
    const liked = myLikes.has(item.id);
    return (
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Pressable onPress={() => navigation.navigate('PublicProfile', { userId: item.user_id })} style={{ flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 }}>
          <Avatar uri={item.avatar_url} name={item.display_name} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>{item.display_name || item.username || 'Sportif'}</Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>@{item.username || 'membre'} · {formatRelative(item.created_at)}</Text>
          </View>
        </Pressable>
        {item.photo_url ? (
          <View>
            <MediaImage uri={item.photo_url} style={{ width: '100%', aspectRatio: 1 }} />
            {item.selfie_url ? <MediaImage uri={item.selfie_url} style={{ position: 'absolute', right: 12, bottom: 12, width: 82, height: 82, borderRadius: 16, borderWidth: 2, borderColor: colors.text }} /> : null}
          </View>
        ) : null}
        <View style={{ padding: 12 }}>
          <View style={{ flexDirection: 'row', gap: 18, marginBottom: 8 }}>
            <Pressable onPress={() => like(item)}><Text style={{ color: liked ? colors.accent : colors.text, fontSize: 18 }}>♥ {formatCount(item.likes_count)}</Text></Pressable>
            <Pressable onPress={() => navigation.navigate('Comments', { postId: item.id, postUserId: item.user_id })}><Text style={{ color: colors.text, fontSize: 18 }}>💬 {formatCount(item.comments_count)}</Text></Pressable>
            <Pressable onPress={() => sharePost(item)}><Text style={{ color: colors.text, fontSize: 18 }}>↗</Text></Pressable>
          </View>
          {item.caption ? <Text style={{ color: colors.text, lineHeight: 20 }}><Text style={{ fontWeight: '700' }}>{item.username} </Text>{item.caption}</Text> : null}
          {item.music_title ? <Text style={{ color: colors.muted, marginTop: 8 }}>♫ {item.music_title}{item.music_artist ? ` — ${item.music_artist}` : ''}</Text> : null}
        </View>
      </Card>
    );
  };

  return (
    <Screen style={{ paddingHorizontal: 0 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8 }}>
        <Heading style={{ marginBottom: 0 }}>Gym<Text style={{ color: colors.accent }}>Social</Text></Heading>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <Pressable onPress={() => navigation.navigate('Notifications')}><Text style={{ color: colors.text, fontSize: 23 }}>🔔{unread > 0 ? ` ${unread}` : ''}</Text></Pressable>
          <Pressable onPress={() => navigation.navigate('CreatePost')}><Text style={{ color: colors.accent, fontSize: 28, fontWeight: '800' }}>＋</Text></Pressable>
        </View>
      </View>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderPost}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 16 }}>
            <StoryBar />
            <Pressable onPress={() => navigation.navigate('Leaderboard')}>
              <Card><Text style={{ color: colors.text, fontWeight: '700' }}>🔥 Classement entre amis <Text style={{ color: colors.accent }}>Voir →</Text></Text></Card>
            </Pressable>
            {error ? <ErrorText>{error}</ErrorText> : null}
            {loading ? <Loading label="Chargement du fil…" /> : null}
          </View>
        }
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} />}
        ListEmptyComponent={!loading ? <Text style={{ color: colors.muted, textAlign: 'center', margin: 24 }}>Aucune publication pour le moment.</Text> : null}
      />
    </Screen>
  );
}
