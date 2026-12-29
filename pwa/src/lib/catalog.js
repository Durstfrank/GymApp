const items = [
  ['Pectoraux', 'Développé couché barre', 'Barbell Bench Press', ['bench press','bench','flat bench','barbell bench']],
  ['Pectoraux', 'Développé couché haltères', 'Dumbbell Bench Press', ['dumbbell bench','db bench']],
  ['Pectoraux', 'Développé incliné barre', 'Incline Bench Press', ['incline bench','incline press']],
  ['Pectoraux', 'Développé incliné haltères', 'Incline Dumbbell Press', ['incline dumbbell','incline db']],
  ['Pectoraux', 'Développé décliné', 'Decline Bench Press', ['decline bench','decline press']],
  ['Pectoraux', 'Écarté couché haltères', 'Dumbbell Fly', ['dumbbell fly','db fly','chest fly']],
  ['Pectoraux', 'Écarté incliné haltères', 'Incline Dumbbell Fly', ['incline fly','incline dumbbell fly']],
  ['Pectoraux', 'Écarté à la poulie', 'Cable Fly', ['cable fly','cable crossover','flyes','cable flyes']],
  ['Pectoraux', 'Pompes', 'Push Ups', ['push up','pushup','push-up','pushups']],
  ['Pectoraux', 'Dips buste penché', 'Chest Dips', ['chest dip','dip','benched dip']],
  ['Dos', 'Tractions pronation', 'Pull Ups', ['pull up','pullup','pull-up','chin up']],
  ['Dos', 'Tractions supination', 'Chin Ups', ['chin up','underhand pull up','underhand pullup']],
  ['Dos', 'Tirage vertical poitrine', 'Lat Pulldown', ['lat pulldown','pulldown','latissimus','lat machine']],
  ['Dos', 'Tirage horizontal assis', 'Seated Row', ['seated row','cable row','machine row','rowing machine']],
  ['Dos', 'Rowing barre', 'Barbell Row', ['barbell row','bent over row','bent-over row','pendlay row','bb row']],
  ['Dos', 'Rowing haltère un bras', 'Dumbbell Row', ['dumbbell row','db row','one arm row','unilateral row']],
  ['Dos', 'Rowing poitrine appuyée', 'Chest Supported Row', ['chest supported row','t-bar row','machine row']],
  ['Dos', 'Soulevé de terre', 'Deadlift', ['deadlift','conventional deadlift','barbell deadlift']],
  ['Dos', 'Pull-over à la poulie', 'Cable Pullover', ['cable pullover','pullover','chest pullover']],
  ['Dos', 'Extensions lombaires', 'Back Extension', ['back extension','hyperextension','reverse hyper']],
  ['Épaules', 'Développé militaire', 'Overhead Press', ['military press','overhead press','ohp','shoulder press','standing military']],
  ['Épaules', 'Développé épaules haltères', 'Dumbbell Press', ['dumbbell press','db press','shoulder press']],
  ['Épaules', 'Élévations latérales', 'Lateral Raises', ['lateral raise','side raise','lateral raises','side raises','shoulders']],
  ['Épaules', 'Élévations latérales à la poulie', 'Cable Lateral Raise', ['cable lateral raise','machine lateral raise']],
  ['Épaules', 'Oiseau avec haltères', 'Dumbbell Reverse Fly', ['reverse fly','reverse pec deck','posterior delt fly']],
  ['Épaules', 'Face pull', 'Face Pull', ['face pull','face pulls','rope face pull']],
  ['Épaules', 'Haussements d\'épaules', 'Shrugs', ['shrug','shrugs','trap shrugs']],
  ['Épaules', 'Élévations frontales', 'Front Raises', ['front raise','front raises','frontal raise']],
  ['Biceps', 'Curl barre', 'Barbell Curl', ['barbell curl','bicep curl','bar curl','curl','bb curl']],
  ['Biceps', 'Curl barre EZ', 'EZ Bar Curl', ['ez bar curl','ez curl','ez bar']],
  ['Biceps', 'Curl haltères alterné', 'Dumbbell Curl', ['dumbbell curl','db curl','alternating curl']],
  ['Biceps', 'Curl incliné', 'Incline Dumbbell Curl', ['incline curl','incline dumbbell curl','incline db curl']],
  ['Biceps', 'Curl marteau', 'Hammer Curl', ['hammer curl','hammer curls','neutral grip curl']],
  ['Biceps', 'Curl pupitre', 'Preacher Curl', ['preacher curl','scott curl','preacher bench curl']],
  ['Biceps', 'Curl à la poulie', 'Cable Curl', ['cable curl','rope curl','machine curl']],
  ['Biceps', 'Curl concentration', 'Concentration Curl', ['concentration curl','seated curl']],
  ['Triceps', 'Extension triceps à la poulie', 'Triceps Pushdown', ['triceps pushdown','pushdown','rope pushdown','cable pushdown','triceps extension','tricep extension']],
  ['Triceps', 'Extension corde au-dessus de la tête', 'Rope Overhead Extension', ['overhead extension','rope overhead extension','triceps overhead']],
  ['Triceps', 'Barre au front', 'Skullcrushers', ['skullcrusher','skull crusher','lying triceps extension','overhead extension']],
  ['Triceps', 'Extension haltère un bras', 'Single Arm Dumbbell Extension', ['single arm extension','overhead dumbbell extension']],
  ['Triceps', 'Développé couché prise serrée', 'Close Grip Bench Press', ['close grip bench','cgbp','narrow grip press']],
  ['Triceps', 'Dips triceps', 'Triceps Dips', ['dips','triceps dip','tricep dip','bench dip','chair dip']],
  ['Triceps', 'Kickback triceps', 'Triceps Kickback', ['triceps kickback','dumbbell kickback','kickback']],
  ['Triceps', 'Extension triceps inversée', 'Reverse Grip Pushdown', ['reverse pushdown','underhand pushdown']],
  ['Jambes', 'Squat barre', 'Barbell Squat', ['squat','back squat','barbell squat','barbell']],
  ['Jambes', 'Squat avant', 'Front Squat', ['front squat','frontal squat','goblet squat']],
  ['Jambes', 'Presse à cuisses', 'Leg Press', ['leg press','machine leg press']],
  ['Jambes', 'Fentes marchées', 'Lunges', ['lunge','lunges','walking lunge','walking lunges']],
  ['Jambes', 'Fentes bulgares', 'Bulgarian Split Squat', ['bulgarian split squat','split squat','bulgarian','rear foot elevated']],
  ['Jambes', 'Soulevé de terre roumain', 'Romanian Deadlift', ['rdl','romanian deadlift','rum deadlift']],
  ['Jambes', 'Leg curl allongé', 'Lying Leg Curl', ['lying leg curl','lying curl','leg curl']],
  ['Jambes', 'Leg curl assis', 'Seated Leg Curl', ['seated leg curl','seated curl','machine curl']],
  ['Jambes', 'Leg extension', 'Leg Extension', ['leg extension','quad extension','quad machine']],
  ['Jambes', 'Hack squat', 'Hack Squat', ['hack squat','hack machine']],
  ['Jambes', 'Step-up', 'Step Ups', ['step up','step ups','box step']],
  ['Jambes', 'Good morning', 'Good Morning', ['good morning','gm exercise']],
  ['Fessiers', 'Hip thrust', 'Hip Thrust', ['hip thrust','barbell hip thrust','glute bridge']],
  ['Fessiers', 'Pont fessier', 'Glute Bridge', ['glute bridge','bridge','hip bridge']],
  ['Fessiers', 'Abduction de hanche', 'Hip Abduction', ['hip abduction','abduction machine','side abduction']],
  ['Fessiers', 'Extension de hanche à la poulie', 'Cable Kickback', ['cable kickback','cable extension','rope kickback']],
  ['Fessiers', 'Soulevé de terre sumo', 'Sumo Deadlift', ['sumo deadlift','sumo dl','wide stance deadlift']],
  ['Fessiers', 'Kickback fessier', 'Glute Kickback', ['glute kickback','kickback','machine kickback']],
  ['Abdos', 'Crunch au sol', 'Floor Crunch', ['crunch','floor crunch','crunches']],
  ['Abdos', 'Crunch à la poulie', 'Cable Crunch', ['cable crunch','machine crunch','rope crunch']],
  ['Abdos', 'Relevés de jambes suspendu', 'Leg Raises', ['leg raise','leg raises','hanging leg raise','hanging leg raises']],
  ['Abdos', 'Relevés de genoux', 'Knee Raises', ['knee raise','knee raises','hanging knee raise']],
  ['Abdos', 'Planche', 'Plank', ['plank','planks','forearm plank','front plank']],
  ['Abdos', 'Planche latérale', 'Side Plank', ['side plank','side planks','lateral plank']],
  ['Abdos', 'Roue abdominale', 'Ab Wheel', ['ab wheel','ab roller','wheel rollout']],
  ['Abdos', 'Russian twists', 'Russian Twist', ['russian twist','russian twists','seated twist']],
  ['Mollets', 'Extensions mollets debout', 'Calf Raise', ['calf raise','calf raises','standing calf raise','seated calf raise','calf machine']],
  ['Mollets', 'Extensions mollets assis', 'Seated Calf Raise', ['seated calf raise','seated calf','seated raises']],
  ['Mollets', 'Extensions mollets à la presse', 'Leg Press Calf Raise', ['leg press calf raise','calf raise on press']],
  ['Mollets', 'Extensions mollets unilatérales', 'Single Leg Calf Raise', ['single leg calf raise','unilateral calf raise','one legged']],
  ['Cardio', 'Course sur tapis', 'Treadmill', ['treadmill','running','treadmill running','cardio']],
  ['Cardio', 'Vélo stationnaire', 'Stationary Bike', ['stationary bike','exercise bike','bike','cycling']],
  ['Cardio', 'Rameur', 'Rowing Machine', ['rowing machine','rower','rowing']],
  ['Cardio', 'Marche inclinée', 'Incline Walk', ['incline walk','incline treadmill','incline walking']],
  ['Cardio', 'Corde à sauter', 'Jump Rope', ['jump rope','skipping','rope jumping']],
  ['Cardio', 'Burpees', 'Burpees', ['burpee','burpees','burpee exercise']],
  ['Pectoraux', 'Chest press à la machine', 'Chest Press Machine', ['chest press','machine press','chest machine']],
  ['Pectoraux', 'Pec deck', 'Pec Deck', ['pec deck','pec fly','butterfly machine']],
  ['Pectoraux', 'Cable crossover', 'Cable Crossover', ['cable crossover','cable fly','crossover']],
  ['Dos', 'Rowing à la machine', 'Machine Row', ['machine row','rowing machine','seated row machine']],
  ['Dos', 'Tirage vertical à la machine', 'Machine Pulldown', ['machine pulldown','lat machine','pulldown machine']],
  ['Épaules', 'Développé épaules à la machine', 'Machine Shoulder Press', ['machine shoulder press','shoulder press machine']],
  ['Jambes', 'Adducteurs à la machine', 'Adductor Machine', ['adductor machine','inner thigh machine','adduction']],
  ['Fessiers', 'Abducteurs à la machine', 'Abductor Machine', ['abductor machine','outer thigh machine','abduction']],
  ['Jambes', 'Hack squat à la machine', 'Hack Squat Machine', ['hack squat machine','hack machine squat']],
  ['Mollets', 'Mollets à la machine', 'Machine Calf Raise', ['machine calf raise','calf machine','vertical calf']],
  ['Étirement', 'Étirement des ischio-jambiers debout', 'Standing Hamstring Stretch', ['hamstring stretch','standing hamstring'], '20–30 s par côté'],
  ['Étirement', 'Étirement des ischio-jambiers assis', 'Seated Hamstring Stretch', ['seated hamstring','sitting hamstring stretch'], '20–30 s par côté'],
  ['Étirement', 'Étirement des quadriceps debout', 'Standing Quad Stretch', ['quad stretch','standing quad'], '20–30 s par côté'],
  ['Étirement', 'Étirement des fléchisseurs de hanche', 'Hip Flexor Stretch', ['hip flexor stretch','psoas stretch'], '20–30 s par côté'],
  ['Étirement', 'Étirement du piriforme (figure 4)', 'Piriformis Stretch', ['piriformis stretch','figure 4','figure four'], '20–30 s par côté'],
  ['Étirement', 'Étirement des adducteurs (papillon)', 'Butterfly Stretch', ['butterfly stretch','adductor stretch','butterfly'], '30 s'],
  ['Étirement', 'Étirement des mollets au mur', 'Wall Calf Stretch', ['calf stretch','wall calf','standing calf stretch'], '20–30 s par côté'],
  ['Étirement', 'Étirement des pectoraux au cadre de porte', 'Doorway Chest Stretch', ['chest stretch','pectorals stretch'], '20–30 s par côté'],
  ['Étirement', 'Étirement croisé de l\'épaule', 'Cross Body Shoulder Stretch', ['shoulder stretch','cross body stretch'], '20–30 s par côté'],
  ['Étirement', 'Étirement des triceps au-dessus de la tête', 'Overhead Triceps Stretch', ['triceps stretch','overhead stretch'], '20–30 s par côté'],
  ['Étirement', 'Étirement du grand dorsal au mur', 'Lat Stretch', ['lat stretch','latissimus stretch'], '20–30 s par côté'],
  ['Étirement', 'Posture de l\'enfant (dos)', 'Child\'s Pose', ['child\'s pose','childs pose','yoga'], '30–45 s'],
  ['Étirement', 'Rotation thoracique au sol', 'Thoracic Rotation', ['thoracic rotation','spine rotation'], '8 répétitions par côté'],
  ['Étirement', 'Étirement du cobra (abdominaux)', 'Cobra Stretch', ['cobra stretch','cobra pose'], '20–30 s'],
  ['Étirement', 'Étirement latéral du cou', 'Neck Stretch', ['neck stretch','lateral neck stretch'], '15–20 s par côté'],
  ['Étirement', 'Étirement des fléchisseurs du poignet', 'Wrist Flexor Stretch', ['wrist stretch','forearm stretch'], '20 s par côté'],
  ['Étirement', 'Étirement des extenseurs du poignet', 'Wrist Extensor Stretch', ['wrist extensor stretch','forearm extensor'], '20 s par côté'],
  ['Étirement', 'Torsion allongée du dos', 'Spinal Twist', ['spinal twist','lying twist','lower back twist'], '20–30 s par côté'],
];

export const exerciseCatalog = items.map(([muscle_group, name, name_en, aliases, description], index) => ({
  id: `axia-${index + 1}`,
  name,
  name_en,
  aliases,
  muscle_group,
  ...(description ? { description } : {}),
}));

export const muscleGroups = ['Tout', ...new Set(exerciseCatalog.map((exercise) => exercise.muscle_group))];

export const normalizeText = (text) => {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-_]/g, ' ')
    .trim();
};

export const searchBilingualExercise = (exercise, query) => {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return { match: false, type: null };
  
  const nameFrMatch = normalizeText(exercise.name).includes(normalizedQuery);
  const nameEnMatch = exercise.name_en && normalizeText(exercise.name_en).includes(normalizedQuery);
  const aliasMatch = exercise.aliases && exercise.aliases.some((alias) => normalizeText(alias).includes(normalizedQuery));
  
  if (nameFrMatch) return { match: true, type: 'fr' };
  if (nameEnMatch) return { match: true, type: 'en' };
  if (aliasMatch) return { match: true, type: 'alias' };
  
  return { match: false, type: null };
};
