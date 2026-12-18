import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { supabase } from '../lib/supabase';
import { Button, Card, colors, ErrorText, Field, Heading, Loading, Pill, Screen } from '../components/ui';

const groups = ['Tout', 'Biceps', 'Triceps', 'Chest', 'Back', 'Legs', 'Shoulders', 'Abs'];
const groupColors = { Biceps: '#e91e63', Triceps: '#9c27b0', Chest: '#ff5722', Back: '#2196f3', Legs: '#4caf50', Shoulders: '#ff9800', Abs: '#00bcd4' };
const suggested = ['Push / Pull / Legs', 'Upper / Lower', 'Full Body'];

export default function TrainScreen({ navigation }) {
  const [exercises, setExercises] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('Tout');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [exerciseResult, programResult] = await Promise.all([
      supabase.from('exercises').select('*').order('popularite', { ascending: false }).limit(200),
      supabase.from('programs').select('*').order('created_at', { ascending: false }).limit(100),
    ]);
    const queryError = exerciseResult.error || programResult.error;
    if (queryError) throw queryError;
    setExercises(exerciseResult.data || []);
    setPrograms(programResult.data || []);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch((loadError) => setError(loadError.message)).finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const filtered = useMemo(() => exercises.filter((exercise) => (
    (group === 'Tout' || exercise.muscle_group?.toLowerCase() === group.toLowerCase())
    && exercise.name?.toLowerCase().includes(query.toLowerCase())
  )), [exercises, group, query]);

  const startProgram = async (program) => {
    try {
      const { data, error: queryError } = await supabase.from('program_exercises')
        .select('exercise_id,day_label,sets,reps,ordre')
        .eq('program_id', program.id).order('ordre');
      if (queryError) throw queryError;
      const exerciseIds = [...new Set((data || []).map((row) => row.exercise_id).filter(Boolean))];
      let exercisesById = new Map();
      if (exerciseIds.length) {
        const { data: exerciseRows, error: exerciseError } = await supabase.from('exercises')
          .select('id,name,muscle_group').in('id', exerciseIds);
        if (exerciseError) throw exerciseError;
        exercisesById = new Map((exerciseRows || []).map((exercise) => [exercise.id, exercise]));
      }
      navigation.navigate('WorkoutSession', {
        title: program.name,
        programId: program.id,
        exercises: (data || []).map((row) => exercisesById.get(row.exercise_id) || { id: row.exercise_id, name: 'Exercice' }),
      });
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  return (
    <Screen>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View>
            <Heading>Entraînement</Heading>
            <Text style={{ color: colors.muted, marginBottom: 10 }}>Programmes suggérés</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {suggested.map((title) => <Button key={title} title={title} secondary style={{ marginRight: 4 }} onPress={() => navigation.navigate('WorkoutSession', { title, exercises: [] })} />)}
            </View>
            {programs.map((program) => <Pressable key={program.id} onPress={() => startProgram(program)}><Card><Text style={{ color: colors.text, fontWeight: '700' }}>{program.name}</Text><Text style={{ color: colors.muted, marginTop: 4 }}>{program.description || `${program.days_per_week || '?'} jours par semaine · ${program.level || ''}`}</Text></Card></Pressable>)}
            <Text style={{ color: colors.muted, marginBottom: 8 }}>Bibliothèque d’exercices</Text>
            <Field value={query} onChangeText={setQuery} placeholder="Rechercher un exercice" />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
              {groups.map((item) => <Pill key={item} active={item === group} onPress={() => setGroup(item)}>{item}</Pill>)}
            </View>
            <ErrorText>{error}</ErrorText>
            {loading ? <Loading /> : null}
          </View>
        }
        renderItem={({ item }) => (
          <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '700' }}>{item.name}</Text>
              <Text style={{ color: groupColors[item.muscle_group] || colors.muted, marginTop: 3 }}>{item.muscle_group}</Text>
            </View>
            <Pressable onPress={() => navigation.navigate('WorkoutSession', { title: item.name, exercises: [item] })}><Text style={{ color: colors.accent, fontSize: 20 }}>＋</Text></Pressable>
          </Card>
        )}
        ListEmptyComponent={!loading ? <Text style={{ color: colors.muted, margin: 18 }}>Aucun exercice trouvé.</Text> : null}
      />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button title="Minuteur" onPress={() => navigation.navigate('Timer')} style={{ flex: 1 }} />
      </View>
    </Screen>
  );
}
