import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitSocialText, workoutStreak } from './social.js';

test('links mentions and hashtags without linking email addresses or trailing punctuation', () => {
  assert.deepEqual(splitSocialText('Salut @anne.marie, #Jambes ! a@b.com #musclé.'), [
    { type: 'text', value: 'Salut ' },
    { type: 'mention', value: '@anne.marie' },
    { type: 'text', value: ', ' },
    { type: 'tag', value: '#Jambes' },
    { type: 'text', value: ' ! a@b.com ' },
    { type: 'tag', value: '#musclé' },
    { type: 'text', value: '.' },
  ]);
});

test('counts distinct consecutive local workout days, allowing yesterday', () => {
  const now = new Date(2026, 11, 19, 12);
  const date = (day, hour = 12) => new Date(2026, 11, day, hour);
  assert.equal(workoutStreak([], now), 0);
  assert.equal(workoutStreak([date(19, 8), date(19, 20), date(18), date(16)], now), 2);
  assert.equal(workoutStreak([date(18), date(17)], now), 2);
  assert.equal(workoutStreak([date(17)], now), 0);
});
