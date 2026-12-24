import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeStoryGroups, splitSocialText, workoutStreak } from './social.js';

test('les stories expirées ne restent pas visibles dans le cache', () => {
  const groups = [{ userId: 'a', stories: [{ expires_at: '2026-12-24T11:00:00Z' }, { expires_at: '2026-12-24T13:00:00Z' }] },
    { userId: 'b', stories: [{ expires_at: '2026-12-24T11:00:00Z' }] }];
  const result = activeStoryGroups(groups, Date.parse('2026-12-24T12:00:00Z'));
  assert.equal(result.length, 1);
  assert.equal(result[0].stories.length, 1);
  assert.equal(groups[0].stories.length, 2);
});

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
