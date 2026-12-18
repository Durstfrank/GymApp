import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Button, Card, colors, ErrorText, Field, Heading, Screen } from '../components/ui';

const blankSet = (number) => ({ set_number: number, weight_kg: '', reps: '' });

export default function WorkoutSessionScreen({ route, navigation }) {
  const { session } = useAuth();
  const { title = 'Séance libre', programId = null, exercises: initialExercises = [] } = route.params || {};
  const [exercises, setExercises] = useState(initialExercises.map((exercise) => ({
    ...exercise,
    sets: [blankSet(1), blankSet(2), blankSet(3)],
  })));
  const [library, setLibrary] = useState([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [startedAt, setStartedAt] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const startTimer = setTimeout(() => setStartedAt(Date.now()), 0);
    return () => clearTimeout(startTimer);
  }, []);

  useEffect(() => {
    if (startedAt === null) return undefined;
    const timer = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [startedAt]);

  const elapsed = useMemo(() => startedAt === null ? 0 : Math.max(0, Math.floor((tick - startedAt) / 1000)), [startedAt, tick]);
  const addExercise = (exercise) => {
    setExercises((current) => [...current, { ...exercise, sets: [blankSet(1), blankSet(2), blankSet(3)] }]);
    setShowLibrary(false);
  };

  const save = async () => {
    const sets = exercises.flatMap((exercise) => exercise.sets
      .filter((set) => Number(set.weight_kg) > 0 && Number(set.reps) > 0)
      .map((set) => ({ ...set, exercise_id: exercise.id, exercise_name: exercise.name })));
    if (!sets.length) {
      setError('Ajoutez au moins une série avec le poids et les répétitions.');
      return;
    }
    setBusy(true);
    setError('');
    let workoutId;
    try {
      const exerciseIds = [...new Set(sets.map((set) => set.exercise_id).filter(Boolean))];
      const { data: previousWorkouts, error: previousWorkoutsError } = await supabase
        .from('workouts').select('id').eq('user_id', session.user.id);
      if (previousWorkoutsError) throw previousWorkoutsError;
      const previousWorkoutIds = (previousWorkouts || []).map((workout) => workout.id);
      const previousMax = new Map();
      if (previousWorkoutIds.length && exerciseIds.length) {
        const { data: previousSets, error: previousSetsError } = await supabase.from('workout_sets')
          .select('exercise_id,weight_kg')
          .in('workout_id', previousWorkoutIds)
          .in('exercise_id', exerciseIds);
        if (previousSetsError) throw previousSetsError;
        for (const previousSet of previousSets || []) {
          previousMax.set(
            previousSet.exercise_id,
            Math.max(previousMax.get(previousSet.exercise_id) || 0, Number(previousSet.weight_kg || 0)),
          );
        }
      }
      const { data: workout, error: workoutError } = await supabase.from('workouts').insert({
        user_id: session.user.id,
        program_id: programId,
        title,
        duration_min: Math.max(1, Math.round(elapsed / 60)),
      }).select('id').single();
      if (workoutError) throw workoutError;
      workoutId = workout.id;
      const { error: setsError } = await supabase.from('workout_sets').insert(
        sets.map(({ exercise_id, exercise_name, set_number, weight_kg, reps }) => ({
          workout_id: workoutId,
          exercise_id,
          exercise_name,
          set_number,
          weight_kg: Number(weight_kg),
          reps: Number(reps),
        })),
      );
      if (setsError) throw setsError;
      const records = sets.filter((set) => set.exercise_id && Number(set.weight_kg) > (previousMax.get(set.exercise_id) || 0));
      if (records.length) {
        const { error: notificationError } = await supabase.from('notifications').insert({
          user_id: session.user.id,
          actor_id: session.user.id,
          type: 'personal_record',
          content: `Nouveau record : ${records.map((record) => `${record.exercise_name} (${record.weight_kg} kg)`).join(', ')}`,
          read: false,
        });
        if (notificationError) throw notificationError;
      }
      Alert.alert('Séance enregistrée', records.length ? 'Bravo pour votre nouveau record !' : 'Votre entraînement a bien été sauvegardé.');
      navigation.popToTop();
    } catch (saveError) {
      if (workoutId) {
        const { error: rollbackError } = await supabase.from('workouts').delete().eq('id', workoutId);
        if (rollbackError) setError(`${saveError.message} (La séance partielle n’a pas pu être annulée : ${rollbackError.message})`);
        else setError(saveError.message);
      } else setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  const loadLibrary = async () => {
    const { data, error: queryError } = await supabase.from('exercises').select('id,name,muscle_group').order('name').limit(200);
    if (queryError) setError(queryError.message);
    else {
      setLibrary(data || []);
      setShowLibrary(true);
    }
  };

  return (
    <Screen>
      <Text style={{ color: colors.accent, fontSize: 18, fontWeight: '700' }}>
        {String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}
      </Text>
      <Heading>{title}</Heading>
      <FlatList
        data={showLibrary ? library : exercises}
        keyExtractor={(item, index) => `${item.id || item.name}-${index}`}
        renderItem={({ item, index }) => showLibrary
          ? <Pressable onPress={() => addExercise(item)}><Card><Text style={{ color: colors.text }}>{item.name} · {item.muscle_group}</Text></Card></Pressable>
          : (
            <Card>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 17, marginBottom: 8 }}>{item.name}</Text>
              {item.sets.map((set, setIndex) => (
                <View key={set.set_number} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ color: colors.muted, width: 38 }}>Série {set.set_number}</Text>
                  <View style={{ flex: 1 }}><Field value={String(set.weight_kg)} onChangeText={(value) => setExercises((current) => current.map((exercise, exerciseIndex) => exerciseIndex === index ? { ...exercise, sets: exercise.sets.map((row, i) => i === setIndex ? { ...row, weight_kg: value } : row) } : exercise))} placeholder="kg" keyboardType="decimal-pad" /></View>
                  <View style={{ flex: 1 }}><Field value={String(set.reps)} onChangeText={(value) => setExercises((current) => current.map((exercise, exerciseIndex) => exerciseIndex === index ? { ...exercise, sets: exercise.sets.map((row, i) => i === setIndex ? { ...row, reps: value } : row) } : exercise))} placeholder="rép." keyboardType="number-pad" /></View>
                </View>
              ))}
              <Button title="+ Ajouter une série" secondary onPress={() => setExercises((current) => current.map((exercise, i) => i === index ? { ...exercise, sets: [...exercise.sets, blankSet(exercise.sets.length + 1)] } : exercise))} />
            </Card>
          )}
        ListEmptyComponent={<Text style={{ color: colors.muted, textAlign: 'center', margin: 20 }}>{showLibrary ? 'Choisissez un exercice' : 'Ajoutez des exercices à votre séance.'}</Text>}
      />
      {showLibrary ? <Button title="Retour à la séance" secondary onPress={() => setShowLibrary(false)} /> : <Button title="+ Ajouter un exercice" secondary onPress={loadLibrary} />}
      <ErrorText>{error}</ErrorText>
      {!showLibrary ? <Button title={busy ? 'Enregistrement…' : 'Terminer la séance'} onPress={save} disabled={busy} /> : null}
    </Screen>
  );
}
