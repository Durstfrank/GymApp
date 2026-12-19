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
  return Math.round(pounds / 5) * 5;
}

export function estimatedOneRm(weight, reps) {
  const load = Number(weight);
  const count = Number(reps);
  return load > 0 && count > 0 ? load * (1 + count / 30) : 0;
}
