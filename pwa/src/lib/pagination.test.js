import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cursorFilter, mergeMessagePages } from './pagination.js';

test('paginates by timestamp and id in both directions', () => {
  const cursor = { created_at: '2026-12-22T12:34:56+00:00', id: '00000000-0000-0000-0000-000000000001' };
  assert.equal(cursorFilter(cursor), `created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`);
  assert.equal(cursorFilter(cursor, true), `created_at.gt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.gt.${cursor.id})`);
});

test('merges message pages without losing history or duplicating refreshed messages', () => {
  const current = [
    { id: 'b', created_at: '2026-12-22T12:00:00+00:00', image_url: 'photo.jpg' },
    { id: 'c', created_at: '2026-12-22T12:00:00+00:00', body: 'message' },
  ];
  const incoming = [
    { id: 'a', created_at: '2026-12-22T12:00:00+00:00', body: 'ancien' },
    { id: 'c', created_at: '2026-12-22T12:00:00+00:00', read_at: '2026-12-22T12:01:00+00:00' },
    { id: 'd', created_at: '2026-12-22T12:02:00+00:00', selfie_url: 'selfie.jpg' },
  ];
  const merged = mergeMessagePages(current, incoming);
  assert.deepEqual(merged.map((message) => message.id), ['a', 'b', 'c', 'd']);
  assert.equal(merged[1].image_url, 'photo.jpg');
  assert.equal(merged[2].body, 'message');
  assert.equal(merged[2].read_at, '2026-12-22T12:01:00+00:00');
  assert.equal(merged[3].selfie_url, 'selfie.jpg');
});