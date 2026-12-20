import test from 'node:test';
import assert from 'node:assert/strict';
import { isLatestSession, suggestedWeight, workoutRecommendation } from './strength.js';

test('les recommandations utilisent Epley et les références personnelles', () => {
  const exercise = { name: 'Développé couché barre', recommendedReps: 8 };
  const profile = { bench_1rm: 225 };
  assert.equal(suggestedWeight(exercise.name, profile, 8), 178);
  assert.deepEqual(workoutRecommendation(exercise, profile, null, ''), { weight: 178, reps: 8 });
  assert.deepEqual(workoutRecommendation(exercise, profile, { weight: 180, reps: 10 }, 5), { weight: 206, reps: 10 });
  assert.deepEqual(workoutRecommendation({ name: 'Autre', reps: 12 }, {}, null, ''), { weight: 0, reps: 12 });
});

test('seule la séance du dernier workout du bon programme est marquée', () => {
  const program = { id: 'p1', name: 'Push / Pull / Legs' };
  assert.equal(isLatestSession({ title: 'Push / Pull / Legs · Pull' }, program, { name: 'Pull' }), true);
  assert.equal(isLatestSession({ title: 'Push / Pull / Legs · Pull' }, program, { name: 'Push' }), false);
  assert.equal(isLatestSession({ program_id: 'p2', title: 'Pull' }, program, { name: 'Pull' }), false);
  assert.equal(isLatestSession({ program_id: 'p1', title: 'Pull' }, program, { name: 'Pull' }), true);
});
