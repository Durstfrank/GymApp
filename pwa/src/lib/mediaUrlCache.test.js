import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readMediaUrlCache, writeMediaUrlCache } from './mediaUrlCache.js';

test('restores only unexpired URLs for the same account and clears them on logout', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const cache = new Map([
    ['old', { url: 'old-url', expiresAt: 99 }],
    ['photo', { url: 'signed-url', expiresAt: 200 }],
  ]);
  writeMediaUrlCache(storage, 'user-one', cache, 100);
  assert.deepEqual([...readMediaUrlCache(storage, 'user-one', 100)], [['photo', { url: 'signed-url', expiresAt: 200 }]]);
  assert.equal(readMediaUrlCache(storage, 'user-two', 100).size, 0);
  assert.equal(readMediaUrlCache(storage, 'user-one', 201).size, 0);
  writeMediaUrlCache(storage, null, cache, 100);
  assert.equal(values.size, 0);
});

test('tolerates unavailable session storage', () => {
  const storage = { getItem() { throw new Error('unavailable'); }, setItem() { throw new Error('unavailable'); } };
  assert.equal(readMediaUrlCache(storage, 'user').size, 0);
  assert.doesNotThrow(() => writeMediaUrlCache(storage, 'user', new Map()));
});