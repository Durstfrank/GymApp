const ratios = [
  [/bench|chest|press|pec|push-up|push up|developpe couche|developpe incline|developpe decline/i, 'bench_1rm', 1],
  [/deadlift|romanian|rdl|hinge|souleve de terre/i, 'deadlift_1rm', 1],
  [/squat|leg press|presse a cuisses|lunge|fente|split squat|quad/i, 'squat_1rm', 1],
  [/curl|biceps/i, 'bench_1rm', 0.3],
  [/triceps|pushdown|skull crusher|extension triceps|barre au front|dips triceps/i, 'bench_1rm', 0.35],
  [/row|pulldown|pull-up|pull up|back|traction|tirage|rowing/i, 'deadlift_1rm', 0.55],
  [/shoulder|overhead|military|lateral raise|epaule|elevation laterale/i, 'bench_1rm', 0.55],
  [/leg extension|leg curl|hamstring/i, 'squat_1rm', 0.4],
  [/calf|mollet/i, 'squat_1rm', 0.35],
  [/hip thrust|glute|fessier|pont fessier/i, 'squat_1rm', 0.7],
];

export function suggestedWeight(exerciseName, profile, reps = 8) {
  const normalizedName = String(exerciseName || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const match = ratios.find(([pattern]) => pattern.test(normalizedName));
  if (!match) return 0;
  const oneRm = Number(profile?.[match[1]] || 0) * match[2];
  if (oneRm <= 0) return 0;
  const pounds = oneRm / (1 + Number(reps || 8) / 30);
  return Math.round(pounds);
}

export function workoutRecommendation(exercise, profile, reference, reps) {
  const recommendedReps = Number(reference?.reps) || Number(exercise.recommendedReps) || Number(exercise.reps) || 8;
  const count = Number(reps) || recommendedReps;
  const referenceOneRm = estimatedOneRm(reference?.weight, reference?.reps);
  return {
    reps: recommendedReps,
    weight: referenceOneRm ? Math.round(referenceOneRm / (1 + count / 30)) : suggestedWeight(exercise.name, profile, count),
  };
}

export function recommendationForSet(exercise, setIndex, profile, baseReference) {
  const prior = exercise.sets.slice(0, setIndex).reverse().find((set) => set.referenceUpdate);
  return workoutRecommendation(exercise, profile, prior?.referenceUpdate || baseReference, exercise.sets[setIndex]?.reps);
}

export function resolveWorkoutSet(exercise, setIndex, profile, baseReference) {
  const set = exercise.sets[setIndex];
  const recommendation = recommendationForSet(exercise, setIndex, profile, baseReference);
  return {
    weight: set.weight === '' ? recommendation.weight : Number(set.weight),
    reps: set.reps === '' ? recommendation.reps : Number(set.reps),
  };
}

export function referenceForSet(exercise, setIndex, profile, baseReference) {
  const set = exercise.sets[setIndex];
  const values = resolveWorkoutSet(exercise, setIndex, profile, baseReference);
  return (set.weight !== '' || set.reps !== '') && Number.isFinite(values.weight) && values.weight > 0
    && Number.isInteger(values.reps) && values.reps > 0 ? values : null;
}

export function toggleWorkoutSet(exercise, setIndex, profile, baseReference) {
  const set = exercise.sets[setIndex];
  if (set.done) return { ...set, done: false };
  const values = resolveWorkoutSet(exercise, setIndex, profile, baseReference);
  return {
    ...set,
    done: true,
    weight: set.weight === '' && values.weight > 0 ? String(values.weight) : set.weight,
    reps: set.reps === '' && values.reps > 0 ? String(values.reps) : set.reps,
  };
}

export function resetWorkoutExercise(exercise) {
  return {
    ...exercise,
    sets: exercise.sets.map(({ referenceUpdate, done, ...set }) => ({ ...set, weight: '', reps: '' })),
  };
}

export function isLatestSession(workout, program, session) {
  if (!workout) return false;
  return workout.title === `${program.name} · ${session.name}`
    || (workout.program_id === program.id && workout.title === session.name);
}

export function estimatedOneRm(weight, reps) {
  const load = Number(weight);
  const count = Number(reps);
  return load > 0 && count > 0 ? load * (1 + count / 30) : 0;
}

export function formatRelativeDate(date) {
  if (!date) return null;
  const now = new Date();
  const target = new Date(date);
  const diffMs = now - target;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Aujourd\'hui';
  if (diffDays === 1) return 'Il y a 1 jour';
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return weeks === 1 ? 'Il y a 1 semaine' : `Il y a ${weeks} semaines`;
  }
  const months = Math.floor(diffDays / 30);
  return months === 1 ? 'Il y a 1 mois' : `Il y a ${months} mois`;
}

export function getLastExerciseSession(exerciseName, workoutHistory = []) {
  if (!Array.isArray(workoutHistory) || workoutHistory.length === 0) {
    return null;
  }
  for (const workout of workoutHistory) {
    if (!Array.isArray(workout.exercises)) continue;
    const exercise = workout.exercises.find(e => e.name === exerciseName);
    if (exercise && Array.isArray(exercise.sets)) {
      return {
        sets: exercise.sets.filter(s => s.done || (s.weight && s.reps)),
        date: workout.date || workout.completedAt,
        exercise: exercise,
      };
    }
  }
  return null;
}
