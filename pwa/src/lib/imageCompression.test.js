import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compressImage, validateMediaSize } from './imageCompression.js';

test('rejects uploads at or above their size limit', () => {
  for (const [folder, limit] of [['posts', 2 * 1024 * 1024], ['avatars', 500 * 1024], ['stories', 300 * 1024], ['messages', 2 * 1024 * 1024]]) {
    assert.doesNotThrow(() => validateMediaSize({ size: limit - 1 }, folder));
    assert.throws(() => validateMediaSize({ size: limit }, folder), /inférieur/);
  }
});

test('compresses each image variant to its dimensions and JPEG quality', async (context) => {
  const calls = [];
  const canvas = {
    getContext: () => ({ drawImage: () => {} }),
    toBlob: (callback, type, quality) => {
      calls.push({ width: canvas.width, height: canvas.height, type, quality });
      callback(new Blob(['image'], { type }));
    },
  };
  context.mock.method(URL, 'createObjectURL', () => 'blob:test');
  const revoke = context.mock.method(URL, 'revokeObjectURL', () => {});
  globalThis.document = { createElement: () => canvas };
  globalThis.Image = class {
    naturalWidth = 4000;
    naturalHeight = 3000;
    set src(value) { if (value) this.onload(); }
  };
  context.after(() => { delete globalThis.document; delete globalThis.Image; });
  for (const [variant, dimension, quality] of [['posts', 1080, 0.75], ['stories', 1080, 0.75], ['selfies', 600, 0.75], ['avatars', 256, 0.8], ['messages', 800, 0.75]]) {
    const result = await compressImage(new Blob(['raw']), variant);
    assert.equal(result.type, 'image/jpeg');
    assert.deepEqual(calls.at(-1), { width: dimension, height: Math.round(dimension * 0.75), type: 'image/jpeg', quality });
  }
  assert.equal(revoke.mock.callCount(), 5);
});

test('reduces dimensions again when the initial encoding exceeds the target', async (context) => {
  const widths = [];
  const canvas = {
    getContext: () => ({ drawImage: () => {} }),
    toBlob: (callback) => {
      widths.push(canvas.width);
      callback(new Blob([new Uint8Array(widths.length === 1 ? 250000 : 1000)], { type: 'image/jpeg' }));
    },
  };
  context.mock.method(URL, 'createObjectURL', () => 'blob:test');
  context.mock.method(URL, 'revokeObjectURL', () => {});
  globalThis.document = { createElement: () => canvas };
  globalThis.Image = class {
    naturalWidth = 4000;
    naturalHeight = 3000;
    set src(value) { if (value) this.onload(); }
  };
  context.after(() => { delete globalThis.document; delete globalThis.Image; });
  const result = await compressImage(new Blob(['raw']), 'posts');
  assert.deepEqual(widths, [1080, 918]);
  assert.equal(result.size, 1000);
});