import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, colors, ErrorText, Loading, Screen } from '../components/ui';

export default function ChallengesScreen() {
  const { session } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('workouts').select('id,created_at,duration_min').eq('user_id', session.user.id)
      .gte('created_at', new Date(Date.now() - 7 * 86400000).toISOString())
      .then(({ data, error: queryError }) => {
        if (queryError) setError(queryError.message);
        else setWorkouts(data || []);
      })
      .finally(() => setLoading(false));
  }, [session.user.id]);

  const challenges = [
    { title: '3 séances cette semaine', target: 3, current: workouts.length, icon: '🏋️' },
    { title: '180 minutes actives', target: 180, current: workouts.reduce((sum, row) => sum + Number(row.duration_min || 0), 0), icon: '⏱️' },
  ];

  return (
    <Screen>
      <Text style={{ color: colors.muted, marginBottom: 18 }}>Vos objectifs personnels, calculés sur les 7 derniers jours.</Text>
      {loading ? <Loading /> : challenges.map((challenge) => (
        <Card key={challenge.title}>
          <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>{challenge.icon} {challenge.title}</Text>
          <Text style={{ color: colors.muted, marginTop: 8 }}>{Math.min(challenge.current, challenge.target)} / {challenge.target}</Text>
          <View style={{ height: 8, backgroundColor: '#29292e', borderRadius: 5, marginTop: 10 }}>
            <View style={{ height: 8, width: `${Math.min(100, (challenge.current / challenge.target) * 100)}%`, backgroundColor: colors.accent, borderRadius: 5 }} />
          </View>
          {challenge.current >= challenge.target ? <Text style={{ color: colors.accent, marginTop: 10 }}>Défi relevé ! 🎉</Text> : null}
        </Card>
      ))}
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
