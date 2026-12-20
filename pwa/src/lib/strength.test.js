import test from 'node:test';
import assert from 'node:assert/strict';
import { isLatestSession, recommendationForSet, referenceForSet, resetWorkoutExercise, resolveWorkoutSet, suggestedWeight, toggleWorkoutSet, workoutRecommendation } from './strength.js';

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

test('une référence modifiée ne change que les séries suivantes et suit Epley', () => {
  const profile = { bench_1rm: 225 };
  const exercise = {
    name: 'Développé couché barre',
    recommendedReps: 8,
    sets: [{ weight: '185', reps: '' }, { weight: '', reps: '' }, { weight: '', reps: '10' }],
  };
  const reference = referenceForSet(exercise, 0, profile, null);
  assert.deepEqual(reference, { weight: 185, reps: 8 });
  exercise.sets[0].referenceUpdate = reference;
  assert.deepEqual(recommendationForSet(exercise, 0, profile, null), { weight: 178, reps: 8 });
  assert.deepEqual(resolveWorkoutSet(exercise, 1, profile, null), { weight: 185, reps: 8 });
  assert.deepEqual(resolveWorkoutSet(exercise, 2, profile, null), { weight: 176, reps: 10 });
  exercise.sets[1] = { weight: '', reps: '5' };
  assert.deepEqual(referenceForSet(exercise, 1, profile, null), { weight: 201, reps: 5 });
});

test('valider remplit les champs vides, annuler conserve les valeurs et reset les efface', () => {
  const profile = { squat_1rm: 190 };
  const exercise = { name: 'Squat barre', recommendedReps: 8, sets: [{ id: 'a', weight: '', reps: '' }] };
  const done = toggleWorkoutSet(exercise, 0, profile, null);
  assert.deepEqual(done, { id: 'a', weight: '150', reps: '8', done: true });
  exercise.sets[0] = done;
  assert.deepEqual(toggleWorkoutSet(exercise, 0, profile, null), { ...done, done: false });
  exercise.sets[0].referenceUpdate = { weight: 150, reps: 8 };
  assert.deepEqual(resetWorkoutExercise(exercise).sets, [{ id: 'a', weight: '', reps: '' }]);
});

test('une référence invalide ou incomplète ne peut pas être enregistrée', () => {
  const exercise = { name: 'Autre', recommendedReps: 8, sets: [{ weight: '', reps: '5' }] };
  assert.equal(referenceForSet(exercise, 0, {}, null), null);
  exercise.sets[0] = { weight: '0', reps: '8' };
  assert.equal(referenceForSet(exercise, 0, {}, null), null);
});
