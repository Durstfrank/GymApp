import test from 'node:test';
import assert from 'node:assert/strict';
import { currentProgramWorkouts, elapsedWorkoutSeconds, findExercisePerformance, formatWorkoutTime, latestSessionId, nextSession, renameSession, startWorkoutExercises, summarizeExercisePerformance, withSessionIds, workoutTemplateExercises } from './programSessions.js';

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

test('le programme actuel est le plus pratiqué récemment, avec repli sur la dernière séance', () => {
  const programs = [{ id: 'a', name: 'PPL' }, { id: 'b', name: 'Force' }];
  const now = Date.parse('2026-12-23T12:00:00Z');
  const workouts = [
    { title: 'Force · A', created_at: '2026-12-22T00:00:00Z' },
    { title: 'PPL · Push', created_at: '2026-12-21T00:00:00Z' },
    { title: 'PPL · Pull', created_at: '2026-12-20T00:00:00Z' },
    { program_id: 'a', title: 'Ancien nom', created_at: '2026-10-01T00:00:00Z' },
  ];
  const current = currentProgramWorkouts(workouts, programs, now);
  assert.equal(current.program.id, 'a');
  assert.equal(current.workouts.length, 3);
  assert.equal(currentProgramWorkouts(workouts, programs, Date.parse('2027-03-01T00:00:00Z')).program.id, 'b');
  assert.equal(currentProgramWorkouts([], programs, now), null);
  assert.equal(currentProgramWorkouts(workouts.slice(0, 2), programs, now).program.id, 'b');
});

test('un nom de programme ambigu ou un identifiant inconnu ne sont pas attribués au mauvais programme', () => {
  const workout = { title: 'PPL · Push', created_at: '2026-12-22T00:00:00Z' };
  const programs = [{ id: 'a', name: 'PPL' }, { id: 'b', name: 'PPL' }];
  assert.equal(currentProgramWorkouts([workout], programs, Date.parse('2026-12-23T00:00:00Z')).program, null);
  assert.equal(currentProgramWorkouts([{ ...workout, program_id: 'unknown' }], programs.slice(0, 1)).program, null);
});

test('les tendances comparent les dernières séries de deux workouts distincts', () => {
  const workouts = [{ id: 'new', created_at: '2026-12-22T00:00:00Z' }, { id: 'old', created_at: '2026-12-20T00:00:00Z' }];
  const sets = [
    { id: 'a', exercise_id: 'ex', exercise_name: 'Squat', workout_id: 'new', set_number: 1, weight_kg: 50, reps: 8, created_at: '2026-12-22T01:00:00Z' },
    { id: 'b', exercise_id: 'ex', exercise_name: 'Squat', workout_id: 'new', set_number: 2, weight_kg: 55, reps: 6, created_at: '2026-12-22T01:00:00Z' },
    { id: 'c', exercise_id: 'ex', exercise_name: 'Squat ancien', workout_id: 'old', set_number: 1, weight_kg: 52, reps: 8, created_at: '2026-12-20T01:00:00Z' },
  ];
  const result = findExercisePerformance({ name: 'Squat' }, summarizeExercisePerformance(sets, workouts));
  assert.equal(result.performances[0].weightKg, 55);
  assert.equal(result.performances[0].sets, 2);
  assert.equal(result.performances[1].weightKg, 52);
  assert.equal(findExercisePerformance({ id: 'ex', name: 'Autre nom' }, [result]), result);
  const legacy = summarizeExercisePerformance([sets[0], { ...sets[2], exercise_id: null, exercise_name: 'Squat' }], workouts);
  assert.equal(legacy.length, 1);
  assert.equal(legacy[0].performances.length, 2);
});
