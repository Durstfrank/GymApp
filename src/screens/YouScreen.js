import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { currentStreak, levelForWorkouts } from '../lib/gamification';
import { Avatar, Button, Card, colors, ErrorText, formatCount, Heading, Loading, Screen } from '../components/ui';

const badges = [
  { icon: '🔥', title: 'Premier streak', test: (stats) => stats.streak > 0 },
  { icon: '🏆', title: '10 séances', test: (stats) => stats.workouts >= 10 },
  { icon: '💪', title: 'Force', test: (stats) => stats.volume >= 10000 },
  { icon: '⭐', title: 'Social', test: (stats) => stats.followers >= 10 },
];

export default function YouScreen({ navigation }) {
  const { session, profile, signOut } = useAuth();
  const [stats, setStats] = useState({ workouts: 0, minutes: 0, volume: 0, followers: 0, following: 0, streak: 0 });
  const [workouts, setWorkouts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const userId = session.user.id;
    const [workoutsResult, followersResult, followingResult] = await Promise.all([
      supabase.from('workouts').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(200),
      supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', userId),
      supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', userId),
    ]);
    const queryError = [workoutsResult, followersResult, followingResult].find((item) => item.error)?.error;
    if (queryError) throw queryError;
    const rows = workoutsResult.data || [];
    let sets = [];
    if (rows.length) {
      const { data, error: setsError } = await supabase.from('workout_sets')
        .select('weight_kg,reps').in('workout_id', rows.map((workout) => workout.id));
      if (setsError) throw setsError;
      sets = data || [];
    }
    setWorkouts(rows);
    setStats({
      workouts: rows.length,
      minutes: rows.reduce((sum, workout) => sum + Number(workout.duration_min || 0), 0),
      volume: sets.reduce((sum, set) => sum + Number(set.weight_kg || 0) * Number(set.reps || 0), 0),
      followers: followersResult.count || 0,
      following: followingResult.count || 0,
      streak: currentStreak(rows),
    });
  }, [session.user.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const level = useMemo(() => levelForWorkouts(stats.workouts), [stats.workouts]);
  const weekly = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - index));
    const key = day.toISOString().slice(0, 10);
    return { key, label: day.toLocaleDateString('fr-FR', { weekday: 'narrow' }), count: workouts.filter((workout) => workout.created_at.slice(0, 10) === key).length };
  });
  const maxBar = Math.max(1, ...weekly.map((day) => day.count));

  const logout = async () => {
    try { await signOut(); } catch (signOutError) { setError(signOutError.message); }
  };

  if (loading) return <Loading />;
  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Heading>Vous</Heading>
          <Pressable onPress={() => navigation.navigate('Integrations')}><Text style={{ color: colors.text, fontSize: 24 }}>⚙️</Text></Pressable>
        </View>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Avatar uri={profile?.avatar_url} name={profile?.display_name} size={74} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>{profile?.display_name}</Text>
            <Text style={{ color: colors.muted }}>@{profile?.username}</Text>
            <Text style={{ color: colors.text, marginTop: 8 }}>{formatCount(stats.followers)} abonnés · {formatCount(stats.following)} abonnements</Text>
          </View>
        </Card>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {[`🔥 ${stats.streak} j streak`, '🏆 PR', `${level.icon} ${level.label}`].map((item) => <View key={item} style={{ flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: 10, alignItems: 'center' }}><Text style={{ color: colors.text, fontSize: 12 }}>{item}</Text></View>)}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            ['Séances', stats.workouts],
            ['Temps', `${Math.floor(stats.minutes / 60)} h`],
            ['Volume', `${Math.round(stats.volume).toLocaleString('fr-FR')} kg`],
          ].map(([label, value]) => <Card key={label} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 6 }}><Text style={{ color: colors.text, fontWeight: '800' }}>{value}</Text><Text style={{ color: colors.muted, fontSize: 11 }}>{label}</Text></Card>)}
        </View>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginVertical: 12 }}>Badges</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {badges.map((badge) => <View key={badge.title} style={{ width: '48%', backgroundColor: colors.card, padding: 12, borderRadius: 12, opacity: badge.test(stats) ? 1 : 0.4 }}><Text style={{ color: colors.text }}>{badge.icon} {badge.title}</Text></View>)}
        </View>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginVertical: 14 }}>Cette semaine</Text>
        <Card style={{ flexDirection: 'row', height: 110, alignItems: 'flex-end', justifyContent: 'space-around' }}>
          {weekly.map((day) => <View key={day.key} style={{ alignItems: 'center', gap: 5 }}><View style={{ width: 20, height: Math.max(6, (day.count / maxBar) * 62), backgroundColor: colors.accent, borderRadius: 6 }} /><Text style={{ color: colors.muted }}>{day.label}</Text></View>)}
        </Card>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginVertical: 12 }}>Journal d’entraînement</Text>
        {workouts.slice(0, 8).map((workout) => <Card key={workout.id}><Text style={{ color: colors.text, fontWeight: '700' }}>{workout.title}</Text><Text style={{ color: colors.muted, marginTop: 4 }}>{workout.duration_min || 0} min · {new Date(workout.created_at).toLocaleDateString('fr-FR')}</Text></Card>)}
        {error ? <ErrorText>{error}</ErrorText> : null}
        <Button title="🔗 Intégrations" secondary onPress={() => navigation.navigate('Integrations')} />
        <Button title="🎯 Défis" secondary onPress={() => navigation.navigate('Challenges')} />
        <Button title="Se déconnecter" secondary onPress={logout} />
      </ScrollView>
    </Screen>
  );
}
