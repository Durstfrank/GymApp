import { supabase } from './supabase';
import { compressImage } from './imageCompression';

const MEDIA_BUCKET = 'media';
const SIGNED_URL_SECONDS = 60 * 60;
export const MEDIA_URL_REFRESH_MS = 50 * 60 * 1000;
const signedUrlCache = new Map();
const pendingSignedUrls = new Map();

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

export async function resolveMediaUrl(value) {
  if (!value) return '';
  const path = getStoragePath(value);
  if (!path) return value;

  const cached = signedUrlCache.get(path);
  if (cached && cached.expiresAt > Date.now()) return cached.url;

  const pending = pendingSignedUrls.get(path);
  if (pending) return pending;

  const request = supabase.storage.from(MEDIA_BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS)
    .then(({ data, error }) => {
      if (error) throw error;
      if (!data?.signedUrl) throw new Error('Supabase n’a pas généré de lien média signé.');
      signedUrlCache.set(path, { url: data.signedUrl, expiresAt: Date.now() + MEDIA_URL_REFRESH_MS });
      return data.signedUrl;
    })
    .finally(() => pendingSignedUrls.delete(path));
  pendingSignedUrls.set(path, request);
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
  const path = `${folder}/${userId}/${crypto.randomUUID()}.${extension}`;
  const contentType = blob.type || (extension === 'jpg' ? 'image/jpeg' : 'video/mp4');
  const { data, error } = await supabase.storage.from('media').upload(path, blob, {
    contentType,
    upsert: false,
  });
  if (error) throw error;
  if (data?.path !== path) throw new Error('Supabase n’a pas confirmé le chemin du fichier téléversé.');
  return data.path;
}
