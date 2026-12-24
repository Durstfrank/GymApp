const storageKey = 'axia:media-urls';

export function readMediaUrlCache(storage, owner, now = Date.now()) {
  try {
    const saved = JSON.parse(storage?.getItem(storageKey) || 'null');
    if (!saved || saved.owner !== owner || !Array.isArray(saved.entries)) return new Map();
    return new Map(saved.entries.filter((entry) => Array.isArray(entry) && typeof entry[0] === 'string'
      && typeof entry[1]?.url === 'string' && entry[1].expiresAt > now));
  } catch {
    return new Map();
  }
}

export function writeMediaUrlCache(storage, owner, cache, now = Date.now()) {
  try {
    if (!owner) storage?.removeItem(storageKey);
    else {
      const entries = [...cache].filter(([, value]) => value.expiresAt > now).slice(-200);
      storage?.setItem(storageKey, JSON.stringify({ owner, entries }));
    }
  } catch {
    return;
  }
}