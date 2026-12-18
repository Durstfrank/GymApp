import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, colors, ErrorText, Loading, Screen } from '../components/ui';

function mondayStart() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date;
}

export default function LeaderboardScreen() {
  const { session } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data: follows, error: followsError } = await supabase.from('follows')
        .select('following_id').eq('follower_id', session.user.id);
      if (followsError) throw followsError;
      const ids = [...new Set([session.user.id, ...(follows || []).map((row) => row.following_id)])];
      const start = mondayStart().toISOString();
      const { data, error: queryError } = await supabase.from('leaderboard_cache')
        .select('user_id,display_name,username,week,total_volume')
        .in('user_id', ids).gte('week', start).order('total_volume', { ascending: false }).limit(100);
      if (queryError) throw queryError;
      const latest = new Map();
      for (const row of data || []) {
        const existing = latest.get(row.user_id);
        if (!existing || new Date(row.week) > new Date(existing.week)) latest.set(row.user_id, row);
      }
      if (active) setRows([...latest.values()].sort((a, b) => Number(b.total_volume) - Number(a.total_volume)).slice(0, 10));
    };
    load().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    return () => { active = false; };
  }, [session.user.id]);

  return (
    <Screen>
      <Text style={{ color: colors.muted, marginBottom: 16 }}>Volume total cette semaine · vos abonnements</Text>
      {error ? <ErrorText>{error}</ErrorText> : null}
      {loading ? <Loading /> : rows.map((row, index) => (
        <Card key={row.user_id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Text style={{ color: colors.accent, fontSize: 20, fontWeight: '900', width: 34 }}>{['🥇', '🥈', '🥉'][index] || `#${index + 1}`}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>{row.display_name || row.username}{row.user_id === session.user.id ? ' (toi)' : ''}</Text>
            <Text style={{ color: colors.muted }}>@{row.username}</Text>
          </View>
          <Text style={{ color: colors.accent, fontWeight: '800' }}>{Math.round(Number(row.total_volume)).toLocaleString('fr-FR')} kg</Text>
        </Card>
      ))}
      {!loading && rows.length === 0 ? <Text style={{ color: colors.muted }}>Pas encore de données pour cette semaine.</Text> : null}
    </Screen>
  );
}
