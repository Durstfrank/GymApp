import { useCallback, useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useSocial } from '../context/SocialContext';
import { supabase } from '../lib/supabase';
import { Button, Card, colors, ErrorText, formatCount, Heading, Loading, Pill, Screen } from '../components/ui';

export default function PublicProfileScreen({ route }) {
  const { userId } = route.params;
  const { session } = useAuth();
  const { myFollows, toggleFollow } = useSocial();
  const [profile, setProfile] = useState(null);
  const [counts, setCounts] = useState({ followers: 0, following: 0 });
  const [posts, setPosts] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [bestExercise, setBestExercise] = useState('—');
  const [volume, setVolume] = useState(0);
  const [tab, setTab] = useState('Activités');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [profileResult, followersResult, followingResult, postsResult, workoutsResult] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', userId),
      supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', userId),
      supabase.from('posts').select('id,caption,photo_url,created_at').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('workouts').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    ]);
    const queryError = [profileResult, followersResult, followingResult, postsResult, workoutsResult].find((item) => item.error)?.error;
    if (queryError) throw queryError;
    setProfile(profileResult.data);
    setCounts({ followers: followersResult.count || 0, following: followingResult.count || 0 });
    setPosts(postsResult.data || []);
    setWorkouts(workoutsResult.data || []);
    const workoutIds = (workoutsResult.data || []).map((workout) => workout.id);
    if (workoutIds.length) {
      const { data: sets, error: setsError } = await supabase.from('workout_sets')
        .select('exercise_name,weight_kg,reps').in('workout_id', workoutIds);
      if (setsError) throw setsError;
      const exerciseTotals = new Map();
      let totalVolume = 0;
      for (const set of sets || []) {
        const setVolume = Number(set.weight_kg || 0) * Number(set.reps || 0);
        totalVolume += setVolume;
        exerciseTotals.set(set.exercise_name, (exerciseTotals.get(set.exercise_name) || 0) + setVolume);
      }
      setVolume(totalVolume);
      setBestExercise([...exerciseTotals].sort((a, b) => b[1] - a[1])[0]?.[0] || '—');
    }
  }, [userId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const follow = async () => {
    try {
      const following = await toggleFollow(userId);
      setCounts((current) => ({ ...current, followers: Math.max(0, current.followers + (following ? 1 : -1)) }));
    } catch (followError) {
      setError(followError.message);
    }
  };

  if (loading) return <Loading />;
  const ownProfile = session?.user?.id === userId;
  return (
    <Screen scroll>
      {profile?.avatar_url ? <Image source={{ uri: profile.avatar_url }} style={{ width: 92, height: 92, borderRadius: 46, marginBottom: 14 }} /> : null}
      <Heading style={{ marginBottom: 4 }}>{profile?.display_name || 'Profil'}</Heading>
      <Text style={{ color: colors.muted }}>@{profile?.username}</Text>
      {profile?.bio ? <Text style={{ color: colors.text, marginTop: 10 }}>{profile.bio}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 20, marginVertical: 16 }}>
        <Text style={{ color: colors.text }}>{formatCount(counts.followers)} abonnés</Text>
        <Text style={{ color: colors.text }}>{formatCount(counts.following)} abonnements</Text>
      </View>
      {!ownProfile ? <Button title={myFollows.has(userId) ? 'Abonné ✓' : 'S’abonner'} secondary={myFollows.has(userId)} onPress={follow} /> : null}
      <View style={{ flexDirection: 'row', gap: 8, marginVertical: 14 }}>
        {['Activités', 'Photos', 'Stats'].map((item) => <Pill key={item} active={tab === item} onPress={() => setTab(item)}>{item}</Pill>)}
      </View>
      {error ? <ErrorText>{error}</ErrorText> : null}
      {tab === 'Stats' ? (
        <Card>
          <Text style={{ color: colors.text, lineHeight: 28 }}>
            Salle préférée : {profile?.gym_prefere || '—'}{'\n'}
            Meilleur exercice : {bestExercise}{'\n'}
            Séances : {workouts.length}{'\n'}
            Temps total : {workouts.reduce((sum, workout) => sum + Number(workout.duration_min || 0), 0)} min{'\n'}
            Volume total : {Math.round(volume).toLocaleString('fr-FR')} kg
          </Text>
        </Card>
      ) : tab === 'Photos' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {posts.filter((post) => post.photo_url).map((post) => <Image key={post.id} source={{ uri: post.photo_url }} style={{ width: '32%', aspectRatio: 1 }} />)}
        </View>
      ) : posts.map((post) => (
        <Card key={post.id}><Text style={{ color: colors.text }}>{post.caption || 'Publication'}</Text>{post.photo_url ? <Image source={{ uri: post.photo_url }} style={{ width: '100%', aspectRatio: 1, marginTop: 10, borderRadius: 10 }} /> : null}</Card>
      ))}
      {tab === 'Activités' ? workouts.map((workout) => <Card key={workout.id}><Text style={{ color: colors.text, fontWeight: '700' }}>{workout.title}</Text><Text style={{ color: colors.muted }}>{workout.duration_min || 0} min · {new Date(workout.created_at).toLocaleDateString('fr-FR')}</Text></Card>) : null}
    </Screen>
  );
}
