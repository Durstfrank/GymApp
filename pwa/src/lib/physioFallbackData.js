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
    { 
      id: 'neck_upper_trapezius', 
      zone_id: 'neck', 
      name: 'Trapèze supérieur',
      description: 'Entre la nuque et l\'épaule',
      ordre: 1 
    },
    { 
      id: 'neck_elevator_scapulae', 
      zone_id: 'neck', 
      name: 'Élévateur de la scapula',
      description: 'Entre la nuque et l\'omoplate',
      ordre: 2 
    },
    { 
      id: 'neck_scm', 
      zone_id: 'neck', 
      name: 'SCM (Sternocléidomastoïdien)',
      description: 'Muscle sur le côté du cou',
      ordre: 3 
    },
    { 
      id: 'neck_cervicals', 
      zone_id: 'neck', 
      name: 'Cervicales générales',
      description: 'Tension globale de la nuque',
      ordre: 4 
    },
    { 
      id: 'neck_suboccipital', 
      zone_id: 'neck', 
      name: 'Sous-occipitaux',
      description: 'Base du crâne et haute nuque',
      ordre: 5 
    },
    { 
      id: 'neck_jaw', 
      zone_id: 'neck', 
      name: 'Mâchoire & Tempes',
      description: 'Tension de la mâchoire et tempes',
      ordre: 6 
    },
  ],
  shoulder: [
    { id: 'shoulder_front', zone_id: 'shoulder', name: 'Avant de l\'épaule', description: 'Avant de l\'épaule', ordre: 1 },
    { id: 'shoulder_top', zone_id: 'shoulder', name: 'Haut de l\'épaule', description: 'Haut de l\'épaule', ordre: 2 },
    { id: 'shoulder_back', zone_id: 'shoulder', name: 'Arrière de l\'épaule', description: 'Arrière de l\'épaule', ordre: 3 },
  ],
  'upper-back': [
    { id: 'upper_back_mid', zone_id: 'upper-back', name: 'Milieu du dos', description: 'Milieu du dos', ordre: 1 },
    { id: 'upper_back_traps', zone_id: 'upper-back', name: 'Trapèzes', description: 'Trapèzes du dos', ordre: 2 },
    { id: 'upper_back_scapula', zone_id: 'upper-back', name: 'Omoplate', description: 'Région de l\'omoplate', ordre: 3 },
  ],
  'lower-back': [
    { id: 'lower_back_left', zone_id: 'lower-back', name: 'Bas du dos gauche', description: 'Gauche du bas du dos', ordre: 1 },
    { id: 'lower_back_center', zone_id: 'lower-back', name: 'Centre bas du dos', description: 'Centre du bas du dos', ordre: 2 },
    { id: 'lower_back_right', zone_id: 'lower-back', name: 'Bas du dos droit', description: 'Droit du bas du dos', ordre: 3 },
  ],
  elbow: [
    { id: 'elbow_inner', zone_id: 'elbow', name: 'Intérieur du coude', description: 'Face interne du coude', ordre: 1 },
    { id: 'elbow_outer', zone_id: 'elbow', name: 'Extérieur du coude', description: 'Face externe du coude', ordre: 2 },
    { id: 'elbow_top', zone_id: 'elbow', name: 'Haut du coude', description: 'Haut du coude', ordre: 3 },
  ],
  wrist: [
    { id: 'wrist_front', zone_id: 'wrist', name: 'Face avant du poignet', description: 'Flexors et muscles de la face antérieure', ordre: 1 },
    { id: 'wrist_back', zone_id: 'wrist', name: 'Face arrière du poignet', description: 'Extensors et muscles de la face postérieure', ordre: 2 },
    { id: 'wrist_side', zone_id: 'wrist', name: 'Côtés du poignet', description: 'Muscles radial et ulnaire', ordre: 3 },
  ],
  hip: [
    { id: 'hip_front', zone_id: 'hip', name: 'Avant de la hanche', description: 'Fléchisseurs de hanche (iliopsoas, rectus femoris)', ordre: 1 },
    { id: 'hip_back', zone_id: 'hip', name: 'Arrière de la hanche', description: 'Extenseurs et glutéaux', ordre: 2 },
    { id: 'hip_side', zone_id: 'hip', name: 'Côtés de la hanche', description: 'Abducteurs et adducteurs', ordre: 3 },
  ],
  knee: [
    { id: 'knee_front', zone_id: 'knee', name: 'Avant du genou', description: 'Quadriceps et muscles antérieurs', ordre: 1 },
    { id: 'knee_back', zone_id: 'knee', name: 'Arrière du genou', description: 'Ischio-jambiers et muscles postérieurs', ordre: 2 },
    { id: 'knee_side', zone_id: 'knee', name: 'Côtés du genou', description: 'Muscles latéraux et médians', ordre: 3 },
  ],
  ankle: [
    { id: 'ankle_front', zone_id: 'ankle', name: 'Avant de la cheville', description: 'Tibia antérieur et muscles antérieurs', ordre: 1 },
    { id: 'ankle_back', zone_id: 'ankle', name: 'Arrière de la cheville', description: 'Mollet et muscles postérieurs', ordre: 2 },
    { id: 'ankle_side', zone_id: 'ankle', name: 'Côtés de la cheville', description: 'Muscles latéraux et médians', ordre: 3 },
  ],
  foot: [
    { id: 'foot_top', zone_id: 'foot', name: 'Dessus du pied', description: 'Muscles du dessus (extenseurs)', ordre: 1 },
    { id: 'foot_bottom', zone_id: 'foot', name: 'Plante du pied', description: 'Plante et arche du pied', ordre: 2 },
    { id: 'foot_heel', zone_id: 'foot', name: 'Talon', description: 'Calcanéum et talon d\'Achille', ordre: 3 },
  ],
};

export const FALLBACK_EXERCISES = {
  'neck_upper_trapezius': [
    {
      id: 'neck-trapezius-stretch',
      subzone_id: 'neck_upper_trapezius',
      name: 'Étirement du trapèze',
      type: 'étirement',
      duration: 30,
      description: 'Étirement du trapèze supérieur',
      steps: ['Assis(e)', 'Incliner la tête vers le côté', 'Maintenir 30 secondes'],
      tips: ['Pas de force', 'Respirer'],
      precaution: 'Arrêter si douleur aigüe',
      source: 'axia',
    },
  ],
  'neck_elevator_scapulae': [
    {
      id: 'neck-elevator-stretch',
      subzone_id: 'neck_elevator_scapulae',
      name: 'Étirement élévateur scapula',
      type: 'étirement',
      duration: 30,
      description: 'Soulager la tension de l\'élévateur',
      steps: ['Assis(e)', 'Tourner la tête légèrement', 'Incliner vers le bas', 'Maintenir 30 secondes'],
      tips: ['Mouvement doux', 'Pas de force'],
      precaution: 'Consulter en cas de persistance',
      source: 'axia',
    },
  ],
  'neck_scm': [
    {
      id: 'neck-scm-stretch',
      subzone_id: 'neck_scm',
      name: 'Étirement SCM',
      type: 'étirement',
      duration: 30,
      description: 'Étirement du sternocléidomastoïdien',
      steps: ['Assis(e) droit(e)', 'Tourner la tête lentement', 'Incliner légèrement', 'Maintenir 30 secondes'],
      tips: ['Mouvement fluide', 'Respiration normale'],
      precaution: 'Pas de rotation brusque',
      source: 'axia',
    },
  ],
  'neck_cervicals': [
    {
      id: 'neck-cervical-stretch',
      subzone_id: 'neck_cervicals',
      name: 'Étirement cervical complet',
      type: 'étirement',
      duration: 45,
      description: 'Soulager la tension générale de la nuque',
      steps: ['Assis(e)', 'Incliner lentement vers l\'avant', 'Maintenir 45 secondes', 'Respirer profondément'],
      tips: ['Pas de force excessive', 'Mouvement progressif'],
      precaution: 'Arrêter immédiatement si douleur',
      source: 'axia',
    },
  ],
  'neck_suboccipital': [
    {
      id: 'neck-suboccipital-massage',
      subzone_id: 'neck_suboccipital',
      name: 'Massage sous-occipital',
      type: 'massage',
      duration: 60,
      description: 'Massage de la base du crâne',
      steps: ['Assis(e) ou allongé(e)', 'Mains derrière la tête', 'Masser doucement', '60 secondes'],
      tips: ['Pression douce', 'Mouvements circulaires'],
      precaution: 'Ne pas appuyer trop fort',
      source: 'axia',
    },
  ],
  'neck_jaw': [
    {
      id: 'neck-jaw-release',
      subzone_id: 'neck_jaw',
      name: 'Relaxation mâchoire',
      type: 'relaxation',
      duration: 30,
      description: 'Relâcher la tension de la mâchoire',
      steps: ['Assis(e)', 'Ouvrir lentement la bouche', 'Maintenir 30 secondes', 'Fermer doucement'],
      tips: ['Respiration lente', 'Détendre les muscles'],
      precaution: 'Pas de force',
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
