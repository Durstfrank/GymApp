export function withSessionIds(program) {
  return {
    ...program,
    sessions: program.sessions.map((session, index) => ({
      ...session,
      id: session.id || `existing:${index}:${session.name}`,
    })),
  };
}

export function nextSession(sessions, id) {
  const names = new Set(sessions.map((session) => session.name.toLocaleLowerCase('fr')));
  let number = sessions.length + 1;
  while (names.has(`séance ${number}`)) number += 1;
  return { id, name: `Séance ${number}`, duration_min: 45, exercises: [] };
}

export function renameSession(sessions, id, name, lastWorkoutId) {
  const trimmed = name.trim();
  if (!trimmed) return { error: 'Le nom de la séance ne peut pas être vide.' };
  if (sessions.some((session) => session.id !== id && session.name.toLocaleLowerCase('fr') === trimmed.toLocaleLowerCase('fr'))) {
    return { error: 'Une séance porte déjà ce nom.' };
  }
  return { sessions: sessions.map((session) => session.id === id
    ? { ...session, name: trimmed, ...(lastWorkoutId ? { lastCompletedWorkoutId: lastWorkoutId } : {}) }
    : session) };
}

export function latestSessionId(workout, program) {
  if (!workout) return null;
  if (workout.id && workout.id === program.ignoredLatestWorkoutId) return null;
  const remembered = workout.id && program.sessions.find((session) => session.lastCompletedWorkoutId === workout.id);
  if (remembered) return remembered.id;
  return program.sessions.find((session) => (
    workout.title === `${program.name} · ${session.name}`
    || (workout.program_id === program.id && workout.title === session.name)
  ))?.id || null;
}

export function elapsedWorkoutSeconds(startedAt, now = Date.now()) {
  if (startedAt == null) return 0;
  return Math.max(0, Math.floor((now - startedAt) / 1000));
}

export function startWorkoutExercises(exercises) {
  return exercises.map((exercise) => ({
    ...exercise,
    sets: exercise.sets.map((set) => ({ ...set, done: false })),
  }));
}

export function formatWorkoutTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function workoutTemplateExercises(exercises) {
  return exercises.map((exercise) => ({
    ...exercise,
    sets: exercise.sets.map(({ done, referenceUpdate, recordId, ...set }) => set),
  }));
}

export function workoutProgram(workout, programs) {
  const byId = workout.program_id && programs.find((program) => program.id === workout.program_id);
  if (byId) return { key: `id:${byId.id}`, program: byId };
  if (workout.program_id) return { key: `id:${workout.program_id}`, program: null };
  const prefix = workout.title?.includes(' · ') ? workout.title.split(' · ')[0] : null;
  const matches = prefix ? programs.filter((program) => program.name === prefix) : [];
  if (matches.length === 1) return { key: `id:${matches[0].id}`, program: matches[0] };
  return { key: prefix ? `name:${prefix}` : 'free', program: null };
}

export function currentProgramWorkouts(workouts, programs, now = Date.now()) {
  if (!workouts.length) return null;
  const sorted = [...workouts].sort((left, right) => Date.parse(right.created_at) - Date.parse(left.created_at));
  const recent = sorted.filter((workout) => Date.parse(workout.created_at) >= now - 30 * 86400000);
  const candidates = recent.length ? recent : sorted.slice(0, 1);
  const groups = new Map();
  for (const workout of candidates) {
    const identity = workoutProgram(workout, programs);
    const group = groups.get(identity.key) || { ...identity, count: 0 };
    group.count += 1;
    groups.set(identity.key, group);
  }
  const selected = [...groups.values()].sort((left, right) => right.count - left.count)[0];
  return { ...selected, workouts: sorted.filter((workout) => workoutProgram(workout, programs).key === selected.key) };
}

export function summarizeExercisePerformance(sets, workouts) {
  const workoutDates = new Map(workouts.map((workout) => [workout.id, workout.created_at]));
  const groups = new Map();
  const names = new Map();
  const sorted = [...sets].sort((left, right) => (
    Date.parse(workoutDates.get(right.workout_id)) - Date.parse(workoutDates.get(left.workout_id))
    || Date.parse(right.created_at) - Date.parse(left.created_at)
    || Number(right.set_number) - Number(left.set_number)
    || String(right.id).localeCompare(String(left.id))
   ));
  for (const set of sorted) {
    const name = String(set.exercise_name || '').toLocaleLowerCase('fr');
    let group = (set.exercise_id && groups.get(set.exercise_id)) || names.get(name);
    if (group && set.exercise_id && group.id && group.id !== set.exercise_id) group = null;
    if (!group) group = { id: set.exercise_id, name: set.exercise_name, names: new Set(), performances: [] };
    if (set.exercise_id) { group.id = set.exercise_id; groups.set(set.exercise_id, group); }
    if (!names.has(name)) names.set(name, group);
    group.names.add(name);
    let performance = group.performances.find((item) => item.workoutId === set.workout_id);
    if (!performance) {
      performance = { workoutId: set.workout_id, date: workoutDates.get(set.workout_id), weightKg: set.weight_kg, reps: set.reps, sets: 0 };
      group.performances.push(performance);
    }
    performance.sets += 1;
  }
  return [...new Set([...groups.values(), ...names.values()])];
}

export function findExercisePerformance(exercise, performances) {
  const name = String(exercise.name || '').toLocaleLowerCase('fr');
  return performances.find((item) => exercise.id && item.id === exercise.id)
    || performances.find((item) => item.names.has(name));
}
