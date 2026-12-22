import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cursorFilter } from './pagination.js';

test('paginates by timestamp and id in both directions', () => {
  const cursor = { created_at: '2026-12-22T12:34:56+00:00', id: '00000000-0000-0000-0000-000000000001' };
  assert.equal(cursorFilter(cursor), `created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`);
  assert.equal(cursorFilter(cursor, true), `created_at.gt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.gt.${cursor.id})`);
});