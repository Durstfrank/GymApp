-- SQL pour ajouter les colonnes MuscleWiki à la table exercises (Supabase)
-- Exécuter ceci dans le SQL Editor de Supabase

-- Ajouter les nouvelles colonnes (name_en et aliases existent déjà)
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS equipment text;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS difficulty text;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS musclewiki_url text;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS source text DEFAULT 'axia';
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS external_id text;

-- Remplir le champ source pour les exercices Axia existants
UPDATE exercises SET source = 'axia' WHERE source IS NULL OR source = '';

-- Exercices populaires Axia → MuscleWiki URLs (30-50 les plus populaires)
-- Ces URLs pointent vers des ressources MuscleWiki externes
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/chest/barbell-bench-press', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%développé couché%barre%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/back/barbell-deadlift', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%soulevé de terre%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/back/pull-ups', equipment = 'body only', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%traction%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/legs/barbell-squat', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%squat%barre%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/chest/push-ups', equipment = 'body only', difficulty = 'beginner' WHERE LOWER(name) = LOWER('Pompes');
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/arms/barbell-curl', equipment = 'barbell', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%curl%barre%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/shoulders/overhead-press', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%développé militaire%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/dumbbell/exercises/chest/dumbbell-bench-press', equipment = 'dumbbell', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%développé couché%haltère%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/machine/exercises/legs/leg-press', equipment = 'machine', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%presse à cuisses%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/back/barbell-row', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%rowing%barre%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/legs/romanian-deadlift', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%soulevé de terre roumain%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/cable/exercises/chest/cable-crossover', equipment = 'cable', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%écarté%poulie%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/dumbbell/exercises/shoulders/lateral-raise', equipment = 'dumbbell', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%élévation latérale%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/chest/dips', equipment = 'body only', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%dips%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/cable/exercises/arms/tricep-pushdown', equipment = 'cable', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%extension triceps%poulie%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/dumbbell/exercises/arms/hammer-curl', equipment = 'dumbbell', difficulty = 'beginner' WHERE LOWER(name) = LOWER('Curl marteau');
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/legs/hack-squat', equipment = 'machine', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%hack squat%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/cable/exercises/back/face-pull', equipment = 'cable', difficulty = 'beginner' WHERE LOWER(name) = LOWER('Face pull');
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/core/plank', equipment = 'body only', difficulty = 'beginner' WHERE LOWER(name) = LOWER('Planche');
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/legs/front-squat', equipment = 'barbell', difficulty = 'advanced' WHERE LOWER(name) ILIKE '%squat avant%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/dumbbell/exercises/back/dumbbell-row', equipment = 'dumbbell', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%rowing%haltère%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/chest/incline-bench-press', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%développé incliné%barre%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/legs/lunges', equipment = 'body only', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%fentes%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/dumbbell/exercises/shoulders/dumbbell-shoulder-press', equipment = 'dumbbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%développé épaules%haltère%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/cable/exercises/legs/cable-fly', equipment = 'cable', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%leg curl%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/machine/exercises/chest/chest-press', equipment = 'machine', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%chest press%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/chest/close-grip-bench-press', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%développé couché prise serrée%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/dumbbell/exercises/chest/dumbbell-fly', equipment = 'dumbbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%écarté%haltère%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/arms/ez-bar-curl', equipment = 'barbell', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%curl%barre ez%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/core/leg-raise', equipment = 'body only', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%relevés de jambes%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/back/chin-ups', equipment = 'body only', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%traction%supination%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/cable/exercises/chest/cable-crossover', equipment = 'cable', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%cable crossover%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/dumbbell/exercises/legs/goblet-squat', equipment = 'dumbbell', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%squat gobelet%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/back/chest-supported-row', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%rowing poitrine%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/glutes/hip-thrust', equipment = 'body only', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%hip thrust%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/arms/close-grip-pulldown', equipment = 'cable', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%tirage vertical%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/glutes/glute-bridge', equipment = 'body only', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%pont fessier%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/cable/exercises/legs/cable-kickback', equipment = 'cable', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%extension de hanche%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/back/pullover', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%pull-over%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/core/barbell-shrug', equipment = 'barbell', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%haussement%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/chest/chest-dips', equipment = 'body only', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%dips buste%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/cable/exercises/shoulders/cable-lateral-raise', equipment = 'cable', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%élévation latérale%poulie%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/dumbbell/exercises/legs/step-ups', equipment = 'dumbbell', difficulty = 'intermediate' WHERE LOWER(name) ILIKE '%step-up%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/machine/exercises/legs/leg-extension', equipment = 'machine', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%leg extension%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/machine/exercises/legs/leg-curl', equipment = 'machine', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%leg curl%';
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/core/good-morning', equipment = 'barbell', difficulty = 'intermediate' WHERE LOWER(name) = LOWER('Good morning');
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/bodyweight/exercises/cardio/burpees', equipment = 'body only', difficulty = 'advanced' WHERE LOWER(name) = LOWER('Burpees');
UPDATE exercises SET musclewiki_url = 'https://www.musclewiki.org/barbell/exercises/core/barbell-crunch', equipment = 'barbell', difficulty = 'beginner' WHERE LOWER(name) ILIKE '%crunch%';

-- Mettre à jour les difficultés pour les autres exercices Axia existants
UPDATE exercises SET difficulty = 'beginner' WHERE difficulty IS NULL AND source = 'axia';
