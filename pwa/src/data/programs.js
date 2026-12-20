const exercise = (name, sets, reps, rest_seconds = 90) => ({ name, sets, reps, rest_seconds });
const session = (name, duration_min, exercises) => ({
  name,
  duration_min,
  difficulty: duration_min >= 55 ? 'Intermédiaire' : 'Facile',
  equipment: 'Banc, barres et haltères',
  sections: [
    { name: 'Échauffement', exercises: exercises.slice(0, 1) },
    { name: 'Effort principal', parts: ['Partie 1', 'Partie 2'], exercises: exercises.slice(1) },
    { name: 'Retour au calme', exercises: [] },
  ],
  exercises,
});

export const programs = [
  {
    id: 'push-pull-legs',
    name: 'Push / Pull / Legs',
    description: 'Programme équilibré de trois séances, une par groupe de mouvements.',
    days_per_week: 3,
    sessions: [
      session('Push', 50, [
        exercise('Développé couché barre', 4, 8, 120),
        exercise('Développé incliné haltères', 3, 10, 90),
        exercise('Développé militaire', 3, 8, 90),
        exercise('Élévations latérales', 3, 12, 60),
        exercise('Extension triceps à la poulie', 3, 12, 60),
      ]),
      session('Pull', 50, [
        exercise('Soulevé de terre', 3, 5, 150),
        exercise('Tractions pronation', 4, 8, 90),
        exercise('Rowing barre', 3, 8, 90),
        exercise('Face pull', 3, 12, 60),
        exercise('Curl barre EZ', 3, 10, 60),
      ]),
      session('Legs', 55, [
        exercise('Squat barre', 4, 8, 150),
        exercise('Soulevé de terre roumain', 3, 10, 120),
        exercise('Presse à cuisses', 3, 10, 90),
        exercise('Leg curl assis', 3, 12, 60),
        exercise('Extensions mollets debout', 3, 12, 60),
      ]),
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / Lower',
    description: 'Quatre séances alternant le haut et le bas du corps.',
    days_per_week: 4,
    sessions: [
      session('Upper A', 50, [
        exercise('Développé couché barre', 4, 6, 120),
        exercise('Rowing barre', 4, 8, 90),
        exercise('Développé épaules haltères', 3, 10, 90),
        exercise('Tirage vertical poitrine', 3, 10, 75),
        exercise('Curl haltères alterné', 3, 12, 60),
      ]),
      session('Lower A', 55, [
        exercise('Squat barre', 4, 6, 150),
        exercise('Soulevé de terre roumain', 3, 8, 120),
        exercise('Presse à cuisses', 3, 10, 90),
        exercise('Leg curl allongé', 3, 12, 60),
        exercise('Extensions mollets assis', 3, 12, 60),
      ]),
      session('Upper B', 50, [
        exercise('Développé incliné barre', 4, 8, 120),
        exercise('Tractions pronation', 4, 8, 90),
        exercise('Tirage horizontal assis', 3, 10, 75),
        exercise('Élévations latérales', 3, 12, 60),
        exercise('Extension corde au-dessus de la tête', 3, 12, 60),
      ]),
      session('Lower B', 55, [
        exercise('Soulevé de terre', 3, 5, 150),
        exercise('Squat avant', 3, 8, 120),
        exercise('Fentes marchées', 3, 10, 90),
        exercise('Leg extension', 3, 12, 60),
        exercise('Hip thrust', 3, 10, 90),
      ]),
    ],
  },
  {
    id: 'full-body',
    name: 'Full Body',
    description: 'Trois séances variées pour entraîner tout le corps chaque semaine.',
    days_per_week: 3,
    sessions: [
      session('Full Body A', 50, [
        exercise('Squat barre', 3, 8, 120),
        exercise('Développé couché barre', 3, 8, 120),
        exercise('Rowing haltère un bras', 3, 10, 75),
        exercise('Soulevé de terre roumain', 3, 10, 90),
        exercise('Planche', 3, 30, 45),
      ]),
      session('Full Body B', 50, [
        exercise('Soulevé de terre', 3, 5, 150),
        exercise('Développé militaire', 3, 8, 90),
        exercise('Tractions supination', 3, 8, 90),
        exercise('Fentes bulgares', 3, 8, 90),
        exercise('Crunch à la poulie', 3, 12, 45),
      ]),
      session('Full Body C', 50, [
        exercise('Presse à cuisses', 3, 10, 90),
        exercise('Développé incliné haltères', 3, 10, 90),
        exercise('Tirage horizontal assis', 3, 10, 75),
        exercise('Hip thrust', 3, 10, 90),
        exercise('Face pull', 3, 12, 60),
      ]),
    ],
  },
  {
    id: 'stronglifts-5x5',
    name: 'StrongLifts 5x5',
    description: 'Progression simple en mouvements composés; alternez A et B.',
    days_per_week: 3,
    sessions: [
      session('Séance A', 45, [
        exercise('Squat barre', 5, 5, 150),
        exercise('Développé couché barre', 5, 5, 120),
        exercise('Rowing barre', 5, 5, 120),
      ]),
      session('Séance B', 45, [
        exercise('Squat barre', 5, 5, 150),
        exercise('Développé militaire', 5, 5, 120),
        exercise('Soulevé de terre', 1, 5, 180),
      ]),
      session('Séance A / B', 45, [
        exercise('Squat barre', 5, 5, 150),
        exercise('Développé couché barre', 5, 5, 120),
        exercise('Soulevé de terre', 1, 5, 180),
      ]),
    ],
  },
  {
    id: 'phul',
    name: 'PHUL',
    description: 'Quatre séances mêlant travail de force et hypertrophie.',
    days_per_week: 4,
    sessions: [
      session('Upper Power', 55, [
        exercise('Développé couché barre', 4, 5, 150),
        exercise('Rowing barre', 4, 6, 120),
        exercise('Développé militaire', 3, 6, 120),
        exercise('Tractions pronation', 3, 8, 90),
        exercise('Curl barre EZ', 3, 10, 60),
      ]),
      session('Lower Power', 55, [
        exercise('Squat barre', 4, 5, 150),
        exercise('Soulevé de terre', 3, 5, 150),
        exercise('Presse à cuisses', 3, 8, 90),
        exercise('Leg curl allongé', 3, 10, 60),
        exercise('Extensions mollets debout', 3, 12, 60),
      ]),
      session('Upper Hypertrophy', 55, [
        exercise('Développé incliné haltères', 4, 10, 90),
        exercise('Tirage horizontal assis', 4, 10, 75),
        exercise('Écarté à la poulie', 3, 12, 60),
        exercise('Tirage vertical poitrine', 3, 12, 75),
        exercise('Élévations latérales', 3, 15, 45),
        exercise('Extension triceps à la poulie', 3, 12, 60),
      ]),
      session('Lower Hypertrophy', 55, [
        exercise('Squat avant', 4, 8, 120),
        exercise('Soulevé de terre roumain', 4, 10, 90),
        exercise('Fentes marchées', 3, 10, 75),
        exercise('Leg extension', 3, 12, 60),
        exercise('Leg curl assis', 3, 12, 60),
        exercise('Extensions mollets assis', 3, 15, 45),
      ]),
    ],
  },
  {
    id: 'bro-split',
    name: 'Bro Split',
    description: 'Cinq séances ciblées, chacune consacrée à un groupe musculaire.',
    days_per_week: 5,
    sessions: [
      session('Poitrine', 50, [
        exercise('Développé couché barre', 4, 8, 120),
        exercise('Développé incliné haltères', 3, 10, 90),
        exercise('Développé décliné', 3, 10, 90),
        exercise('Écarté à la poulie', 3, 12, 60),
        exercise('Dips buste penché', 3, 10, 75),
      ]),
      session('Dos', 55, [
        exercise('Soulevé de terre', 3, 5, 150),
        exercise('Tractions pronation', 4, 8, 90),
        exercise('Rowing barre', 4, 8, 90),
        exercise('Tirage vertical poitrine', 3, 10, 75),
        exercise('Extensions lombaires', 3, 12, 60),
      ]),
      session('Épaules', 45, [
        exercise('Développé militaire', 4, 8, 120),
        exercise('Élévations latérales', 4, 12, 60),
        exercise('Oiseau avec haltères', 3, 12, 60),
        exercise('Face pull', 3, 12, 60),
        exercise('Haussements d’épaules', 3, 12, 60),
      ]),
      session('Jambes', 55, [
        exercise('Squat barre', 4, 8, 150),
        exercise('Presse à cuisses', 3, 10, 90),
        exercise('Soulevé de terre roumain', 3, 10, 90),
        exercise('Leg curl assis', 3, 12, 60),
        exercise('Extensions mollets debout', 4, 12, 60),
      ]),
      session('Bras', 45, [
        exercise('Curl barre EZ', 4, 10, 60),
        exercise('Curl marteau', 3, 12, 60),
        exercise('Curl pupitre', 3, 12, 60),
        exercise('Extension triceps à la poulie', 4, 10, 60),
        exercise('Barre au front', 3, 10, 60),
        exercise('Dips triceps', 3, 10, 60),
      ]),
    ],
  },
].map((program, index) => {
  const name = `${program.name} ${program.description}`.toLowerCase();
  return {
    ...program,
    category: /pull|dos|bras/.test(name) ? 'Pullup'
      : /cardio|course|endurance/.test(name) ? 'Cardio'
      : /push|pector|triceps/.test(name) ? 'Force'
      : 'Force',
    visual_tone: index % 3 === 0 ? 'push' : index % 3 === 1 ? 'pull' : 'legs',
  };
});
