-- SQL pour ajouter les colonnes bilingues à la table exercises (Supabase)
-- Exécuter ceci dans le SQL Editor de Supabase

ALTER TABLE exercises ADD COLUMN IF NOT EXISTS name_en text;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS aliases text[];

-- Updates pour tous les exercices
UPDATE exercises SET name_en = 'Barbell Bench Press', aliases = ARRAY['bench press','bench','flat bench','barbell bench'] WHERE LOWER(name) = LOWER('Développé couché barre');
UPDATE exercises SET name_en = 'Incline Bench Press', aliases = ARRAY['incline bench','incline press'] WHERE LOWER(name) = LOWER('Développé incliné barre');
UPDATE exercises SET name_en = 'Decline Bench Press', aliases = ARRAY['decline bench','decline press'] WHERE LOWER(name) = LOWER('Développé décliné');
UPDATE exercises SET name_en = 'Cable Fly', aliases = ARRAY['cable fly','cable crossover','flyes','cable flyes'] WHERE LOWER(name) = LOWER('Écarté à la poulie');
UPDATE exercises SET name_en = 'Push Ups', aliases = ARRAY['push up','pushup','push-up','pushups'] WHERE LOWER(name) = LOWER('Pompes');
UPDATE exercises SET name_en = 'Barbell Squat', aliases = ARRAY['squat','back squat','barbell squat','barbell'] WHERE LOWER(name) = LOWER('Squat barre');
UPDATE exercises SET name_en = 'Goblet Squat', aliases = ARRAY['goblet squat','goblet'] WHERE LOWER(name) = LOWER('Squat gobelet');
UPDATE exercises SET name_en = 'Leg Press', aliases = ARRAY['leg press','machine leg press'] WHERE LOWER(name) = LOWER('Presse à cuisses');
UPDATE exercises SET name_en = 'Lunges', aliases = ARRAY['lunge','lunges','walking lunge','walking lunges'] WHERE LOWER(name) = LOWER('Fentes marchées');
UPDATE exercises SET name_en = 'Bulgarian Split Squat', aliases = ARRAY['bulgarian split squat','split squat','bulgarian','rear foot elevated'] WHERE LOWER(name) = LOWER('Fentes bulgares');
UPDATE exercises SET name_en = 'Deadlift', aliases = ARRAY['deadlift','conventional deadlift','barbell deadlift'] WHERE LOWER(name) = LOWER('Soulevé de terre');
UPDATE exercises SET name_en = 'Romanian Deadlift', aliases = ARRAY['rdl','romanian deadlift','rum deadlift'] WHERE LOWER(name) = LOWER('Soulevé de terre roumain');
UPDATE exercises SET name_en = 'Pull Ups', aliases = ARRAY['pull up','pullup','pull-up','chin up'] WHERE LOWER(name) = LOWER('Tractions pronation');
UPDATE exercises SET name_en = 'Lat Pulldown', aliases = ARRAY['lat pulldown','pulldown','latissimus','lat machine'] WHERE LOWER(name) = LOWER('Tirage vertical poitrine');
UPDATE exercises SET name_en = 'Barbell Row', aliases = ARRAY['barbell row','bent over row','bent-over row','pendlay row','bb row'] WHERE LOWER(name) = LOWER('Rowing barre');
UPDATE exercises SET name_en = 'Dumbbell Row', aliases = ARRAY['dumbbell row','db row','one arm row','dumbbell','unilateral row'] WHERE LOWER(name) = LOWER('Rowing haltère un bras');
UPDATE exercises SET name_en = 'Barbell Curl', aliases = ARRAY['barbell curl','bicep curl','bar curl','curl','bb curl'] WHERE LOWER(name) = LOWER('Curl barre');
UPDATE exercises SET name_en = 'Hammer Curl', aliases = ARRAY['hammer curl','hammer curls'] WHERE LOWER(name) = LOWER('Curl marteau');
UPDATE exercises SET name_en = 'Incline Dumbbell Curl', aliases = ARRAY['incline curl','incline dumbbell curl','incline db curl'] WHERE LOWER(name) = LOWER('Curl incliné');
UPDATE exercises SET name_en = 'Triceps Pushdown', aliases = ARRAY['triceps pushdown','pushdown','rope pushdown','cable pushdown','triceps extension','tricep extension'] WHERE LOWER(name) = LOWER('Extension triceps à la poulie');
UPDATE exercises SET name_en = 'Triceps Dips', aliases = ARRAY['dips','triceps dip','tricep dip','bench dip','chair dip'] WHERE LOWER(name) = LOWER('Dips triceps');
UPDATE exercises SET name_en = 'Skullcrushers', aliases = ARRAY['skullcrusher','skull crusher','lying triceps extension','overhead extension'] WHERE LOWER(name) = LOWER('Barre au front');
UPDATE exercises SET name_en = 'Overhead Press', aliases = ARRAY['military press','overhead press','ohp','shoulder press','standing military'] WHERE LOWER(name) = LOWER('Développé militaire');
UPDATE exercises SET name_en = 'Lateral Raises', aliases = ARRAY['lateral raise','side raise','lateral raises','side raises','shoulders'] WHERE LOWER(name) = LOWER('Élévations latérales');
UPDATE exercises SET name_en = 'Face Pull', aliases = ARRAY['face pull','face pulls','rope face pull'] WHERE LOWER(name) = LOWER('Face pull');
UPDATE exercises SET name_en = 'Plank', aliases = ARRAY['plank','planks','forearm plank','front plank'] WHERE LOWER(name) = LOWER('Planche');
UPDATE exercises SET name_en = 'Cable Crunch', aliases = ARRAY['cable crunch','machine crunch','rope crunch'] WHERE LOWER(name) = LOWER('Crunch à la poulie');
UPDATE exercises SET name_en = 'Leg Raises', aliases = ARRAY['leg raise','leg raises','hanging leg raise','hanging leg raises'] WHERE LOWER(name) = LOWER('Relevés de jambes suspendu');
UPDATE exercises SET name_en = 'Calf Raise', aliases = ARRAY['calf raise','calf raises','standing calf raise','seated calf raise','calf machine'] WHERE LOWER(name) = LOWER('Extensions mollets debout');

