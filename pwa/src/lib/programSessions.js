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
