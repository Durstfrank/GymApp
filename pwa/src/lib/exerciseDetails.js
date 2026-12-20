const normalize = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const guides = {
  push: {
    muscles: ['Pectoraux', 'Épaules', 'Triceps'],
    description: 'Un mouvement de poussée sollicitant la poitrine, les épaules et les triceps.',
    steps: ['Placez-vous dans une position stable, les mains alignées avec le mouvement.', 'Descendez lentement en gardant les épaules contrôlées.', 'Poussez sans verrouiller brutalement les articulations.', 'Revenez à la position de départ et répétez.'],
    tips: 'Gardez le tronc gainé et évitez de creuser excessivement le bas du dos.',
  },
  pull: {
    muscles: ['Dos', 'Biceps', 'Épaules'],
    description: 'Un mouvement de tirage sollicitant le dos et les bras.',
    steps: ['Adoptez une position stable et saisissez les poignées ou la barre.', 'Tirez de façon contrôlée en dirigeant les coudes vers le corps.', 'Marquez une courte pause sans hausser les épaules.', 'Revenez lentement sans relâcher complètement la tension.'],
    tips: 'Gardez la colonne neutre et évitez de tirer avec un élan.',
  },
  squat: {
    muscles: ['Quadriceps', 'Fessiers', 'Ischio-jambiers'],
    description: 'Un mouvement de flexion des jambes sollicitant notamment les cuisses et les fessiers.',
    steps: ['Placez les pieds à une largeur confortable et stabilisez le tronc.', 'Fléchissez les hanches et les genoux dans une amplitude confortable.', 'Poussez dans les pieds pour revenir debout.', 'Répétez en gardant le mouvement contrôlé.'],
    tips: 'Gardez les talons en appui et les genoux orientés dans la direction des pieds.',
  },
  hinge: {
    muscles: ['Ischio-jambiers', 'Fessiers', 'Dos'],
    description: 'Un mouvement de charnière de hanche sollicitant la chaîne postérieure.',
    steps: ['Tenez-vous stable, les pieds sous les hanches.', 'Reculez les hanches en gardant le dos neutre et la charge près du corps.', 'Poussez dans les pieds pour redresser les hanches.', 'Redescendez lentement sans arrondir le dos.'],
    tips: 'Choisissez une charge permettant de conserver le dos neutre et le contrôle.',
  },
  core: {
    muscles: ['Abdos'],
    description: 'Un exercice de gainage et de contrôle du tronc.',
    steps: ['Installez-vous de manière stable et contractez doucement les abdominaux.', 'Réalisez ou maintenez la position sans bloquer la respiration.', 'Gardez le bassin et le dos contrôlés.', 'Relâchez lentement avant de recommencer.'],
    tips: 'Privilégiez une position stable plutôt que la durée ou le nombre de répétitions.',
  },
};

const groupMuscles = {
  pectoraux: ['Pectoraux'], dos: ['Dos'], epaules: ['Épaules'], biceps: ['Biceps'],
  triceps: ['Triceps'], jambes: ['Quadriceps', 'Ischio-jambiers', 'Fessiers'],
  fessiers: ['Fessiers'], abdos: ['Abdos'], mollets: ['Mollets'],
};

export function getExerciseDetails(exercise = {}) {
  const name = typeof exercise.name === 'string' && exercise.name.trim() ? exercise.name.trim() : 'Exercice';
  const key = normalize(name);
  const group = normalize(exercise.muscle_group);
  const guide = /pompe|push.?up|developpe couche|developpe incline|chest press|dips buste/.test(key) ? guides.push
    : /squat|presse a cuisses|fente|step.up/.test(key) ? guides.squat
      : /souleve de terre|deadlift|good morning/.test(key) ? guides.hinge
        : /traction|tirage|rowing/.test(key) ? guides.pull
          : /planche|crunch|abdominal|gainage/.test(key) ? guides.core : null;
  const supplied = Array.isArray(exercise.muscles_cibles)
    ? exercise.muscles_cibles.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()) : [];
  const muscles = supplied.length ? supplied : guide?.muscles || groupMuscles[group] || [];
  const description = typeof exercise.description === 'string' && exercise.description.trim() && !/^\d/.test(exercise.description.trim())
    ? exercise.description.trim() : guide?.description || `Effectuez ${name.toLowerCase()} avec une amplitude confortable et contrôlée.`;
  const providedSteps = Array.isArray(exercise.etapes) ? exercise.etapes : exercise.steps;
  const steps = Array.isArray(providedSteps) ? providedSteps.filter((step) => typeof step === 'string' && step.trim()) : [];
  return {
    name,
    description,
    muscles,
    steps: steps.length ? steps : guide?.steps || ['Installez-vous dans une position stable.', 'Effectuez le mouvement lentement dans une amplitude confortable.', 'Respirez régulièrement et revenez à la position de départ.'],
    tips: typeof (exercise.conseils || exercise.tips) === 'string' && (exercise.conseils || exercise.tips).trim() ? (exercise.conseils || exercise.tips).trim()
      : guide?.tips || 'Adaptez l’effort à votre niveau et arrêtez en cas de douleur.',
  };
}

export function exerciseSetCount(exercise) {
  if (Array.isArray(exercise?.sets)) return exercise.sets.length;
  const count = Number(exercise?.sets);
  return Number.isInteger(count) && count > 0 ? count : null;
}

export function muscleKey(value) {
  const key = normalize(value);
  if (/pector/.test(key)) return 'pectoraux';
  if (/epaule|delto/.test(key)) return 'epaules';
  if (/triceps/.test(key)) return 'triceps';
  if (/biceps/.test(key)) return 'biceps';
  if (/ischio/.test(key)) return 'ischios';
  if (/quadriceps/.test(key)) return 'quadriceps';
  if (/fessier/.test(key)) return 'fessiers';
  if (/mollet/.test(key)) return 'mollets';
  if (/abdo|gainage/.test(key)) return 'abdos';
  if (/dos|dorsal/.test(key)) return 'dos';
  return '';
}
