import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { supabase } from '../lib/supabase';
import { Card, colors, ErrorText, Field, Heading, Loading, Pill, Screen } from '../components/ui';

const filters = ['Tout', 'Gyms', 'Suppléments', 'Santé'];

export default function GymScreen() {
  const [places, setPlaces] = useState([]);
  const [filter, setFilter] = useState('Tout');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const { data, error: queryError } = await supabase.from('places').select('*').order('name');
    if (queryError) throw queryError;
    setPlaces(data || []);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const visible = useMemo(() => places.filter((place) => (
    (filter === 'Tout' || place.type?.toLowerCase().includes(filter === 'Gyms' ? 'gym' : filter.toLowerCase()))
    && `${place.name} ${place.address || ''}`.toLowerCase().includes(query.toLowerCase())
  )), [places, filter, query]);

  return (
    <Screen>
      <Heading>Autour de vous</Heading>
      <View style={{ height: 170, borderRadius: 18, backgroundColor: '#1b1b20', justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
        <Text style={{ fontSize: 36 }}>🗺️</Text>
        <Text style={{ color: colors.muted, marginTop: 8 }}>Carte des salles et adresses</Text>
      </View>
      <Field value={query} onChangeText={setQuery} placeholder="Rechercher un lieu" />
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        {filters.map((item) => <Pill key={item} active={filter === item} onPress={() => setFilter(item)}>{item}</Pill>)}
      </View>
      {error ? <ErrorText>{error}</ErrorText> : null}
      {loading ? <Loading /> : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Card>
              <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>{item.icon || '📍'}  {item.name}</Text>
              <Text style={{ color: colors.muted, marginTop: 5 }}>{item.address || item.type} · {item.distance_km ?? '—'} km</Text>
              {item.extra ? <Text style={{ color: colors.muted, marginTop: 5 }}>{item.extra}</Text> : null}
              {item.deal ? <Text style={{ color: colors.accent, marginTop: 8, fontWeight: '700' }}>🎁 {item.deal}</Text> : null}
            </Card>
          )}
          ListEmptyComponent={<Text style={{ color: colors.muted, textAlign: 'center' }}>Aucun lieu trouvé.</Text>}
        />
      )}
    </Screen>
  );
}
