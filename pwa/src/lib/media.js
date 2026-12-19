import { supabase } from './supabase';

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Impossible de lire la photo sélectionnée.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadMedia(blob, folder, userId, extension = 'jpg') {
  const path = `${folder}/${userId}/${crypto.randomUUID()}.${extension}`;
  const contentType = blob.type || (extension === 'jpg' ? 'image/jpeg' : 'video/mp4');
  const { error } = await supabase.storage.from('media').upload(path, blob, {
    contentType,
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from('media').getPublicUrl(path);
  return data.publicUrl;
}
