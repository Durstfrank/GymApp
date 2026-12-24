import { supabase } from './supabase';
import { compressImage, validateMediaSize } from './imageCompression';
import { readMediaUrlCache, writeMediaUrlCache } from './mediaUrlCache';

const MEDIA_BUCKET = 'media';
const SIGNED_URL_SECONDS = 60 * 60;
export const MEDIA_URL_REFRESH_MS = 50 * 60 * 1000;
const signedUrlCache = new Map();
const pendingSignedUrls = new Map();
let cacheGeneration = 0;
let cacheOwner = null;
const transformations = {
  posts: { width: 600, height: 600, resize: 'cover', quality: 70 },
  selfies: { width: 200, height: 200, resize: 'cover', quality: 70 },
  avatars: { width: 128, height: 128, resize: 'cover', quality: 75 },
  stories: { width: 720, quality: 70 },
  messages: { width: 500, quality: 70 },
};

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Impossible de lire la photo sélectionnée.'));
    reader.readAsDataURL(file);
  });
}

function getStoragePath(value) {
  if (typeof value !== 'string' || !value) return null;
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  const signedMarker = `/storage/v1/object/sign/${MEDIA_BUCKET}/`;
  if (value.startsWith(marker)) return decodeURIComponent(value.slice(marker.length));
  if (value.startsWith(signedMarker)) return decodeURIComponent(value.slice(signedMarker.length).split('?')[0]);
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (url.origin !== new URL(supabase.supabaseUrl).origin) return null;
      const markerIndex = url.pathname.indexOf(marker);
      if (markerIndex >= 0) return decodeURIComponent(url.pathname.slice(markerIndex + marker.length));
      const signedIndex = url.pathname.indexOf(signedMarker);
      if (signedIndex >= 0) return decodeURIComponent(url.pathname.slice(signedIndex + signedMarker.length));
    } catch {
      return null;
    }
    return null;
  }
  return decodeURIComponent(value.replace(new RegExp(`^${MEDIA_BUCKET}/`), ''));
}

export function isStoredMedia(value) {
  return getStoragePath(value) !== null;
}

function sessionStorageOrNull() {
  try { return window.sessionStorage; } catch { return null; }
}

export function setMediaCacheOwner(owner) {
  cacheGeneration += 1;
  signedUrlCache.clear();
  pendingSignedUrls.clear();
  cacheOwner = owner || null;
  const storage = sessionStorageOrNull();
  if (cacheOwner) {
    for (const [key, value] of readMediaUrlCache(storage, cacheOwner)) signedUrlCache.set(key, value);
  }
  writeMediaUrlCache(storage, cacheOwner, signedUrlCache);
}

export async function resolveMediaUrl(value, variant = '') {
  if (!value) return '';
  const path = getStoragePath(value);
  if (!path) return value;

  const transform = import.meta.env.VITE_SUPABASE_IMAGE_TRANSFORMATIONS === 'true' ? transformations[variant] : undefined;
  const cacheKey = `${path}:${transform ? variant : 'original'}`;
  const cached = signedUrlCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.url;

  const pending = pendingSignedUrls.get(cacheKey);
  if (pending) return pending;

  const generation = cacheGeneration;
  const request = supabase.storage.from(MEDIA_BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS, transform ? { transform } : undefined)
    .then(({ data, error }) => {
      if (error) throw error;
      if (!data?.signedUrl) throw new Error('Supabase n’a pas généré de lien média signé.');
      if (generation === cacheGeneration) {
        signedUrlCache.set(cacheKey, { url: data.signedUrl, expiresAt: Date.now() + MEDIA_URL_REFRESH_MS });
        writeMediaUrlCache(sessionStorageOrNull(), cacheOwner, signedUrlCache);
      }
      return data.signedUrl;
    })
    .finally(() => { if (pendingSignedUrls.get(cacheKey) === request) pendingSignedUrls.delete(cacheKey); });
  pendingSignedUrls.set(cacheKey, request);
  return request;
}

export async function uploadMedia(blob, folder, userId, extension = 'jpg', variant = folder) {
  const isVideo = blob.type.startsWith('video/') || (!blob.type && ['mp4', 'webm'].includes(extension));
  if (isVideo && folder !== 'stories') throw new Error('Ce média doit être une image.');
  if (!isVideo) {
    let notified = false;
    const timer = setTimeout(() => {
      notified = true;
      window.dispatchEvent(new CustomEvent('axia:compression', { detail: 1 }));
    }, 200);
    try {
      blob = await compressImage(blob, variant);
    } finally {
      clearTimeout(timer);
      if (notified) window.dispatchEvent(new CustomEvent('axia:compression', { detail: -1 }));
    }
    extension = 'jpg';
  }
  validateMediaSize(blob, folder);
  const path = `${folder}/${userId}/${crypto.randomUUID()}.${extension}`;
  const contentType = blob.type || (extension === 'jpg' ? 'image/jpeg' : 'video/mp4');
  const { data, error } = await supabase.storage.from('media').upload(path, blob, {
    contentType,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw error;
  if (data?.path !== path) throw new Error('Supabase n’a pas confirmé le chemin du fichier téléversé.');
  return data.path;
}
