export function calculateVolume(sets) {
  return sets.reduce(
    (total, set) => total + Number(set.weight_kg || 0) * Number(set.reps || 0),
    0,
  );
}

export function levelForWorkouts(count) {
  if (count >= 100) return { label: 'Légende', icon: '👑' };
  if (count >= 50) return { label: 'Élite', icon: '💎' };
  if (count >= 20) return { label: 'Athlète', icon: '🏆' };
  if (count >= 5) return { label: 'Régulier', icon: '⭐' };
  return { label: 'Débutant', icon: '🌱' };
}

export function currentStreak(workouts) {
  const days = new Set(workouts.map((workout) => workout.created_at.slice(0, 10)));
  let streak = 0;
  const date = new Date();
  while (days.has(date.toISOString().slice(0, 10))) {
    streak += 1;
    date.setUTCDate(date.getUTCDate() - 1);
  }
  return streak;
}
