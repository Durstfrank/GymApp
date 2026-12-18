import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Button, Card, colors, ErrorText, Heading, Loading, Pill, Screen } from '../components/ui';

const filters = ['Tous', 'Événements locaux', 'Compétitions', 'Mes événements'];

export default function GroupScreen() {
  const { session } = useAuth();
  const [events, setEvents] = useState([]);
  const [joined, setJoined] = useState(new Set());
  const [filter, setFilter] = useState(filters[0]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [eventsResult, mineResult] = await Promise.all([
      supabase.from('events').select('*').gte('event_date', new Date().toISOString().slice(0, 10)).order('event_date'),
      supabase.from('event_participants').select('event_id').eq('user_id', session.user.id),
    ]);
    const queryError = eventsResult.error || mineResult.error;
    if (queryError) throw queryError;
    setEvents(eventsResult.data || []);
    setJoined(new Set((mineResult.data || []).map((row) => row.event_id)));
  }, [session.user.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const visible = useMemo(() => events.filter((event) => {
    if (filter === 'Mes événements') return joined.has(event.id);
    if (filter === 'Événements locaux') return event.type?.toLowerCase().includes('local');
    if (filter === 'Compétitions') return event.type?.toLowerCase().includes('compét') || event.type?.toLowerCase().includes('competition');
    return true;
  }), [events, filter, joined]);

  const toggle = async (event) => {
    const isJoined = joined.has(event.id);
    const result = isJoined
      ? await supabase.from('event_participants').delete().eq('event_id', event.id).eq('user_id', session.user.id)
      : await supabase.from('event_participants').insert({ event_id: event.id, user_id: session.user.id });
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setJoined((current) => {
      const next = new Set(current);
      if (isJoined) next.delete(event.id);
      else next.add(event.id);
      return next;
    });
    const nextCount = Math.max(0, Number(event.participants_count || 0) + (isJoined ? -1 : 1));
    setEvents((current) => current.map((row) => row.id === event.id ? { ...row, participants_count: nextCount } : row));
    const { error: countError } = await supabase.from('events').update({ participants_count: nextCount }).eq('id', event.id);
    if (countError) setError(countError.message);
  };

  return (
    <Screen>
      <Heading>Groupe</Heading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 14 }}>
        {filters.map((item) => <Pill key={item} active={filter === item} onPress={() => setFilter(item)}>{item}</Pill>)}
      </View>
      {error ? <ErrorText>{error}</ErrorText> : null}
      {loading ? <Loading /> : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const date = new Date(`${item.event_date}T12:00:00`);
            const joinedEvent = joined.has(item.id);
            return (
              <Card>
                <View style={{ flexDirection: 'row', gap: 14 }}>
                  <View style={{ width: 52, height: 58, borderRadius: 12, backgroundColor: item.color || colors.accent, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: colors.text, fontWeight: '800' }}>{date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{item.title}</Text>
                    <Text style={{ color: colors.muted, marginTop: 4 }}>{item.location || 'Lieu à préciser'} · {item.participants_count || 0} participants</Text>
                    <Text style={{ color: item.color || colors.accent, marginTop: 6 }}>{item.tag || item.type || 'Événement'}</Text>
                  </View>
                </View>
                {item.description ? <Text style={{ color: colors.muted, marginTop: 12 }}>{item.description}</Text> : null}
                <Button title={joinedEvent ? 'Je participe ✓' : 'Je participe'} secondary={!joinedEvent} onPress={() => toggle(item)} />
              </Card>
            );
          }}
          ListEmptyComponent={<Text style={{ color: colors.muted, textAlign: 'center', marginTop: 24 }}>Aucun événement dans cette catégorie.</Text>}
        />
      )}
    </Screen>
  );
}
