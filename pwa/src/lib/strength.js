const ratios = [
  [/bench|chest|press|pec|push-up|push up/i, 'bench_1rm', 1],
  [/deadlift|romanian|rdl|hinge/i, 'deadlift_1rm', 1],
  [/squat|leg press|lunge|split squat|quad/i, 'squat_1rm', 1],
  [/curl|biceps/i, 'bench_1rm', 0.3],
  [/triceps|pushdown|skull crusher/i, 'bench_1rm', 0.35],
  [/row|pulldown|pull-up|pull up|back/i, 'deadlift_1rm', 0.55],
  [/shoulder|overhead|military|lateral raise/i, 'bench_1rm', 0.55],
  [/leg extension|leg curl|hamstring/i, 'squat_1rm', 0.4],
  [/calf/i, 'squat_1rm', 0.35],
  [/hip thrust|glute/i, 'squat_1rm', 0.7],
];

export function suggestedWeight(exerciseName, profile, reps = 8) {
  const match = ratios.find(([pattern]) => pattern.test(exerciseName || ''));
  if (!match) return 0;
  const oneRm = Number(profile?.[match[1]] || 0) * match[2];
  if (oneRm <= 0) return 0;
  const pounds = oneRm / (1 + Number(reps || 8) / 30);
  return Math.round(pounds / 5) * 5;
}

export function estimatedOneRm(weight, reps) {
  const load = Number(weight);
  const count = Number(reps);
  return load > 0 && count > 0 ? load * (1 + count / 30) : 0;
}
