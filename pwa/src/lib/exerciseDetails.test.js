import test from 'node:test';
import assert from 'node:assert/strict';
import { programs } from '../data/programs.js';
import { exerciseSetCount, getExerciseDetails, muscleKey } from './exerciseDetails.js';

test('les séries numériques et les séries renseignées donnent un nombre affichable', () => {
  assert.equal(exerciseSetCount({ sets: 3 }), 3);
  assert.equal(exerciseSetCount({ sets: [{ weight: '100' }, { weight: '110' }] }), 2);
  assert.equal(exerciseSetCount({}), null);
});

test('le guide utilise les données fournies et propose un repli pour un exercice incomplet', () => {
  const details = getExerciseDetails({ name: 'Exercice personnel', description: 'Description', etapes: ['Étape'], conseils: 'Conseil', muscles_cibles: ['Biceps'] });
  assert.deepEqual(details, { name: 'Exercice personnel', description: 'Description', steps: ['Étape'], tips: 'Conseil', muscles: ['Biceps'] });
  const fallback = getExerciseDetails({});
  assert.equal(fallback.name, 'Exercice');
  assert.ok(fallback.description && fallback.steps.length && fallback.tips);
  assert.deepEqual(fallback.muscles, []);
});

test('chaque exercice des séances prédéfinies possède un guide affichable', () => {
  for (const program of programs) {
    for (const session of program.sessions) {
      for (const exercise of session.exercises) {
        const details = getExerciseDetails(exercise);
        assert.equal(details.name, exercise.name);
        assert.ok(details.description && details.steps.length && details.tips, exercise.name);
        assert.equal(exerciseSetCount(exercise), exercise.sets);
      }
    }
  }
});

test('les groupes accentués correspondent aux zones du schéma', () => {
  assert.equal(muscleKey('Épaules'), 'epaules');
  assert.equal(muscleKey('Ischio-jambiers'), 'ischios');
  assert.equal(muscleKey('inconnu'), '');
  assert.deepEqual(getExerciseDetails({ name: 'Pompes adaptées' }).muscles, ['Pectoraux', 'Épaules', 'Triceps']);
});

test('les champs de guide Supabase sont pris en compte', () => {
  const details = getExerciseDetails({ name: 'Curl', muscle_group: 'Biceps', steps: ['Monter'], tips: 'Contrôler' });
  assert.deepEqual(details.steps, ['Monter']);
  assert.equal(details.tips, 'Contrôler');
  assert.deepEqual(details.muscles, ['Biceps']);
});
