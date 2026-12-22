export function validateMediaSize(blob, folder) {
  const limit = { posts: 2 * 1024 * 1024, selfies: 2 * 1024 * 1024, avatars: 500 * 1024, stories: 300 * 1024, messages: 2 * 1024 * 1024 }[folder] || 2 * 1024 * 1024;
  if (blob.size >= limit) throw new Error(`Le média compressé doit être inférieur à ${limit >= 1024 * 1024 ? `${limit / (1024 * 1024)} Mo` : `${limit / 1024} Ko`}.`);
}

export async function compressImage(blob, variant = 'posts') {
  const settings = {
    posts: { dimension: 1080, quality: 0.75, bytes: 200 * 1024 },
    stories: { dimension: 1080, quality: 0.75, bytes: 200 * 1024 },
    selfies: { dimension: 600, quality: 0.75, bytes: 100 * 1024 },
    avatars: { dimension: 256, quality: 0.8, bytes: 50 * 1024 },
    messages: { dimension: 800, quality: 0.75, bytes: 120 * 1024 },
  }[variant] || { dimension: 1080, quality: 0.75, bytes: 200 * 1024 };
  const image = new Image();
  const url = URL.createObjectURL(blob);
  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('Impossible de lire la photo sélectionnée.'));
      image.src = url;
    });
    let scale = Math.min(1, settings.dimension / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('La compression des photos est indisponible sur cet appareil.');
    let result;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      result = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', Math.max(0.45, settings.quality - attempt * 0.05)));
      if (!result) throw new Error('Impossible de compresser la photo.');
      if (result.size <= settings.bytes) break;
      scale *= 0.85;
    }
    return result;
  } finally {
    URL.revokeObjectURL(url);
  }
}