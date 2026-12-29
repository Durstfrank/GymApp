// Fallback data for Physio feature (used when Supabase queries fail or before migration)

export const FALLBACK_ZONES = [
  { id: 'neck', name: 'Cou', emoji: '🫀', color: '#ef4444', ordre: 1 },
  { id: 'upper-back', name: 'Haut du dos', emoji: '📍', color: '#f97316', ordre: 2 },
  { id: 'lower-back', name: 'Bas du dos', emoji: '📍', color: '#eab308', ordre: 3 },
  { id: 'shoulder', name: 'Épaule', emoji: '⚽', color: '#22c55e', ordre: 4 },
  { id: 'elbow', name: 'Coude', emoji: '📌', color: '#06b6d4', ordre: 5 },
  { id: 'wrist', name: 'Poignet', emoji: '✋', color: '#3b82f6', ordre: 6 },
  { id: 'hip', name: 'Hanche', emoji: '🦵', color: '#8b5cf6', ordre: 7 },
  { id: 'knee', name: 'Genou', emoji: '🦵', color: '#ec4899', ordre: 8 },
  { id: 'ankle', name: 'Cheville', emoji: '👟', color: '#14b8a6', ordre: 9 },
  { id: 'foot', name: 'Pied', emoji: '🦶', color: '#6366f1', ordre: 10 },
];

export const FALLBACK_SUBZONES = {
  neck: [
    { id: 'neck-front', zone_id: 'neck', name: 'Avant du cou', ordre: 1 },
    { id: 'neck-back', zone_id: 'neck', name: 'Arrière du cou', ordre: 2 },
    { id: 'neck-side', zone_id: 'neck', name: 'Côtés du cou', ordre: 3 },
  ],
  'upper-back': [
    { id: 'upper-back-mid', zone_id: 'upper-back', name: 'Milieu du dos', ordre: 1 },
    { id: 'upper-back-traps', zone_id: 'upper-back', name: 'Trapèzes', ordre: 2 },
    { id: 'upper-back-shoulder-blades', zone_id: 'upper-back', name: 'Omoplate', ordre: 3 },
  ],
  'lower-back': [
    { id: 'lower-back-left', zone_id: 'lower-back', name: 'Bas du dos gauche', ordre: 1 },
    { id: 'lower-back-center', zone_id: 'lower-back', name: 'Centre bas du dos', ordre: 2 },
    { id: 'lower-back-right', zone_id: 'lower-back', name: 'Bas du dos droit', ordre: 3 },
  ],
  shoulder: [
    { id: 'shoulder-front', zone_id: 'shoulder', name: 'Avant de l\'épaule', ordre: 1 },
    { id: 'shoulder-top', zone_id: 'shoulder', name: 'Haut de l\'épaule', ordre: 2 },
    { id: 'shoulder-back', zone_id: 'shoulder', name: 'Arrière de l\'épaule', ordre: 3 },
  ],
  elbow: [
    { id: 'elbow-inner', zone_id: 'elbow', name: 'Intérieur du coude', ordre: 1 },
    { id: 'elbow-outer', zone_id: 'elbow', name: 'Extérieur du coude', ordre: 2 },
    { id: 'elbow-top', zone_id: 'elbow', name: 'Haut du coude', ordre: 3 },
  ],
  wrist: [
    { id: 'wrist-front', zone_id: 'wrist', name: 'Face avant du poignet', ordre: 1 },
    { id: 'wrist-back', zone_id: 'wrist', name: 'Face arrière du poignet', ordre: 2 },
    { id: 'wrist-side', zone_id: 'wrist', name: 'Côtés du poignet', ordre: 3 },
  ],
  hip: [
    { id: 'hip-front', zone_id: 'hip', name: 'Avant de la hanche', ordre: 1 },
    { id: 'hip-back', zone_id: 'hip', name: 'Arrière de la hanche', ordre: 2 },
    { id: 'hip-side', zone_id: 'hip', name: 'Côtés de la hanche', ordre: 3 },
  ],
  knee: [
    { id: 'knee-front', zone_id: 'knee', name: 'Avant du genou', ordre: 1 },
    { id: 'knee-back', zone_id: 'knee', name: 'Arrière du genou', ordre: 2 },
    { id: 'knee-side', zone_id: 'knee', name: 'Côtés du genou', ordre: 3 },
  ],
  ankle: [
    { id: 'ankle-front', zone_id: 'ankle', name: 'Avant de la cheville', ordre: 1 },
    { id: 'ankle-back', zone_id: 'ankle', name: 'Arrière de la cheville', ordre: 2 },
    { id: 'ankle-side', zone_id: 'ankle', name: 'Côtés de la cheville', ordre: 3 },
  ],
  foot: [
    { id: 'foot-top', zone_id: 'foot', name: 'Dessus du pied', ordre: 1 },
    { id: 'foot-bottom', zone_id: 'foot', name: 'Plante du pied', ordre: 2 },
    { id: 'foot-heel', zone_id: 'foot', name: 'Talon', ordre: 3 },
  ],
};

export const FALLBACK_EXERCISES = {
  'neck-front': [
    {
      id: 'neck-stretch-1',
      subzone_id: 'neck-front',
      name: 'Étirement du cou vers l\'avant',
      type: 'étirement',
      duration: 30,
      description: 'Étirement doux de la musculature antérieure du cou',
      steps: ['Assis(e) droit(e)', 'Incliner lentement la tête vers l\'avant', 'Maintenir 30 secondes', 'Respirer profondément'],
      tips: ['Pas de force excessive', 'Mouvement lent et contrôlé'],
      precaution: 'Arrêter si douleur aigüe',
      source: 'axia',
    },
  ],
  'lower-back-center': [
    {
      id: 'lower-back-stretch-1',
      subzone_id: 'lower-back-center',
      name: 'Étirement du bas du dos',
      type: 'étirement',
      duration: 45,
      description: 'Soulager la tension dans le bas du dos',
      steps: ['Allongé(e) sur le dos', 'Plier les genoux, pieds au sol', 'Rapprocher doucement les genoux vers la poitrine', 'Maintenir 45 secondes'],
      tips: ['Mouvement fluide', 'Laisser le dos se détendre graduellement'],
      precaution: 'Consulter en cas de douleur persistante',
      source: 'axia',
    },
  ],
};
