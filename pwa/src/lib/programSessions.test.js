import test from 'node:test';
import assert from 'node:assert/strict';
import { elapsedWorkoutSeconds, formatWorkoutTime, latestSessionId, nextSession, renameSession, startWorkoutExercises, withSessionIds, workoutTemplateExercises } from './programSessions.js';

test('les séances héritées et vides restent valides et les noms ajoutés sont uniques', () => {
  const program = withSessionIds({ sessions: [{ name: 'Séance 2', exercises: [] }, { name: 'Séance 3', exercises: [] }] });
  assert.equal(program.sessions[0].id, 'existing:0:Séance 2');
  assert.deepEqual(nextSession(program.sessions, 'new'), { id: 'new', name: 'Séance 4', duration_min: 45, exercises: [] });
  assert.deepEqual(withSessionIds({ sessions: [] }).sessions, []);
});

test('renommer conserve les exercices et la dernière séance sans badges en double', () => {
  const sessions = [
    { id: 'a', name: 'Push', exercises: [{ name: 'Pompes' }] },
    { id: 'b', name: 'Pull', exercises: [] },
  ];
  const workout = { id: 'w1', title: 'PPL · Push' };
  const program = { id: 'p', name: 'PPL', sessions };
  assert.equal(latestSessionId(workout, program), 'a');
  const result = renameSession(sessions, 'a', '  Haut  ', workout.id);
  assert.equal(result.sessions[0].name, 'Haut');
  assert.deepEqual(result.sessions[0].exercises, [{ name: 'Pompes' }]);
  program.sessions = result.sessions;
  assert.equal(latestSessionId(workout, program), 'a');
  program.sessions.push({ id: 'c', name: 'Push', exercises: [] });
  assert.equal(latestSessionId(workout, program), 'a');
  program.sessions = program.sessions.filter((session) => session.id !== 'a');
  program.ignoredLatestWorkoutId = workout.id;
  assert.equal(latestSessionId(workout, program), null);
  assert.equal(latestSessionId({ id: 'w2', title: 'PPL · Push' }, program), 'c');
});

test('renommer refuse les noms vides et les doublons', () => {
  const sessions = [{ id: 'a', name: 'Push' }, { id: 'b', name: 'Pull' }];
  assert.ok(renameSession(sessions, 'a', '  ').error);
  assert.ok(renameSession(sessions, 'a', ' pull ').error);
});

test('le temps écoulé dépend de la date de départ et les modèles ne gardent pas les séries cochées', () => {
  assert.equal(formatWorkoutTime(elapsedWorkoutSeconds(null, 123000)), '00:00');
  assert.equal(formatWorkoutTime(elapsedWorkoutSeconds(1000, 123000)), '02:02');
  assert.equal(elapsedWorkoutSeconds(2000, 1000), 0);
  assert.deepEqual(workoutTemplateExercises([{ name: 'Squat', sets: [{ weight: '100', reps: '8', done: true, recordId: 'record', referenceUpdate: { weight: 100 } }] }]),
    [{ name: 'Squat', sets: [{ weight: '100', reps: '8' }] }]);
});

test('démarrer réinitialise les coches sans modifier les valeurs du modèle', () => {
  const exercises = [{ name: 'Squat', sets: [{ weight: '100', reps: '8', done: true }] }];
  assert.deepEqual(startWorkoutExercises(exercises), [{ name: 'Squat', sets: [{ weight: '100', reps: '8', done: false }] }]);
  assert.equal(exercises[0].sets[0].done, true);
});
