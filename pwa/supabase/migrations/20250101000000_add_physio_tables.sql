-- Physio Feature - Complete Database Schema and Data
-- Created: 2025-01-01
-- Tables: physio_zones, physio_subzones, physio_exercises, physio_programs, physio_program_exercises, physio_program_completions

-- ============================================================================
-- 1. PHYSIO_ZONES - Main body zones (Cou, Bas du dos, etc.)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.physio_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  "ordre" INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.physio_zones ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "physio_zones_select_all" ON public.physio_zones;
CREATE POLICY "physio_zones_select_all" ON public.physio_zones FOR SELECT USING (TRUE);

-- ============================================================================
-- 2. PHYSIO_SUBZONES - Subcategories within zones
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.physio_subzones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES public.physio_zones(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  "ordre" INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_physio_subzones_zone_id ON public.physio_subzones(zone_id);
ALTER TABLE public.physio_subzones ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "physio_subzones_select_all" ON public.physio_subzones;
CREATE POLICY "physio_subzones_select_all" ON public.physio_subzones FOR SELECT USING (TRUE);

-- ============================================================================
-- 3. PHYSIO_EXERCISES - Individual physiotherapy exercises
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.physio_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subzone_id UUID NOT NULL REFERENCES public.physio_subzones(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES public.exercises(exercise_id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('etirement', 'renforcement', 'mobilite', 'massage')),
  duration TEXT NOT NULL,
  description TEXT NOT NULL,
  steps TEXT[] NOT NULL,
  tips TEXT,
  precaution TEXT,
  source TEXT CHECK (source IN ('OPPQ', 'AQP', 'NHS UK', 'Cochrane')),
  "ordre" INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_physio_exercises_subzone_id ON public.physio_exercises(subzone_id);
CREATE INDEX IF NOT EXISTS idx_physio_exercises_exercise_id ON public.physio_exercises(exercise_id);
ALTER TABLE public.physio_exercises ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "physio_exercises_select_all" ON public.physio_exercises;
CREATE POLICY "physio_exercises_select_all" ON public.physio_exercises FOR SELECT USING (TRUE);

-- ============================================================================
-- 4. PHYSIO_PROGRAMS - User-created physiotherapy programs
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.physio_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  zone_id UUID NOT NULL REFERENCES public.physio_zones(id),
  subzone_id UUID NOT NULL REFERENCES public.physio_subzones(id),
  frequency TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_physio_programs_user_id ON public.physio_programs(user_id);
CREATE INDEX IF NOT EXISTS idx_physio_programs_zone_id ON public.physio_programs(zone_id);
CREATE INDEX IF NOT EXISTS idx_physio_programs_subzone_id ON public.physio_programs(subzone_id);
CREATE INDEX IF NOT EXISTS idx_physio_programs_is_active ON public.physio_programs(is_active);
ALTER TABLE public.physio_programs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "physio_programs_select_own" ON public.physio_programs;
CREATE POLICY "physio_programs_select_own" ON public.physio_programs FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "physio_programs_insert" ON public.physio_programs;
CREATE POLICY "physio_programs_insert" ON public.physio_programs FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "physio_programs_update_own" ON public.physio_programs;
CREATE POLICY "physio_programs_update_own" ON public.physio_programs FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "physio_programs_delete_own" ON public.physio_programs;
CREATE POLICY "physio_programs_delete_own" ON public.physio_programs FOR DELETE USING (user_id = auth.uid());

-- ============================================================================
-- 5. PHYSIO_PROGRAM_EXERCISES - Exercises within a program
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.physio_program_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES public.physio_programs(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES public.physio_exercises(id) ON DELETE CASCADE,
  "ordre" INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_physio_program_exercises_program_id ON public.physio_program_exercises(program_id);
CREATE INDEX IF NOT EXISTS idx_physio_program_exercises_exercise_id ON public.physio_program_exercises(exercise_id);
ALTER TABLE public.physio_program_exercises ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "physio_program_exercises_select_own" ON public.physio_program_exercises;
CREATE POLICY "physio_program_exercises_select_own" ON public.physio_program_exercises FOR SELECT USING (
  program_id IN (SELECT id FROM public.physio_programs WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "physio_program_exercises_insert" ON public.physio_program_exercises;
CREATE POLICY "physio_program_exercises_insert" ON public.physio_program_exercises FOR INSERT WITH CHECK (
  program_id IN (SELECT id FROM public.physio_programs WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "physio_program_exercises_update_own" ON public.physio_program_exercises;
CREATE POLICY "physio_program_exercises_update_own" ON public.physio_program_exercises FOR UPDATE USING (
  program_id IN (SELECT id FROM public.physio_programs WHERE user_id = auth.uid())
) WITH CHECK (
  program_id IN (SELECT id FROM public.physio_programs WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "physio_program_exercises_delete_own" ON public.physio_program_exercises;
CREATE POLICY "physio_program_exercises_delete_own" ON public.physio_program_exercises FOR DELETE USING (
  program_id IN (SELECT id FROM public.physio_programs WHERE user_id = auth.uid())
);

-- ============================================================================
-- 6. PHYSIO_PROGRAM_COMPLETIONS - History of program completions
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.physio_program_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES public.physio_programs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  exercises_done INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_physio_program_completions_program_id ON public.physio_program_completions(program_id);
CREATE INDEX IF NOT EXISTS idx_physio_program_completions_user_id ON public.physio_program_completions(user_id);
CREATE INDEX IF NOT EXISTS idx_physio_program_completions_completed_at ON public.physio_program_completions(completed_at);
ALTER TABLE public.physio_program_completions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "physio_program_completions_select_own" ON public.physio_program_completions;
CREATE POLICY "physio_program_completions_select_own" ON public.physio_program_completions FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "physio_program_completions_insert" ON public.physio_program_completions;
CREATE POLICY "physio_program_completions_insert" ON public.physio_program_completions FOR INSERT WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- DATA INSERTION
-- ============================================================================

-- Delete existing data to allow re-runs
DELETE FROM public.physio_zones WHERE slug IN ('neck', 'lower-back', 'upper-back', 'shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle', 'foot');

-- INSERT ZONES
INSERT INTO public.physio_zones (name, slug, icon, color, "ordre") VALUES
('Cou', 'neck', '🗣️', '#ff9800', 1),
('Bas du dos', 'lower-back', '📍', '#ef4444', 2),
('Haut du dos', 'upper-back', '🔙', '#2196f3', 3),
('Épaule', 'shoulder', '💪', '#ffb03a', 4),
('Coude', 'elbow', '🔄', '#9c27b0', 5),
('Poignet', 'wrist', '✋', '#00bcd4', 6),
('Hanche', 'hip', '⬇️', '#e91e63', 7),
('Genou', 'knee', '🦵', '#4caf50', 8),
('Cheville', 'ankle', '🦶', '#8b5cf6', 9),
('Pied', 'foot', '👣', '#64748b', 10);

-- INSERT SUBZONES - COU
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") 
SELECT id, name, slug, description, ordre FROM (VALUES
((SELECT id FROM public.physio_zones WHERE slug = 'neck'), 'Trapèze supérieur', 'neck-upper-trapezius', 'Muscle situé à la base du cou', 1),
((SELECT id FROM public.physio_zones WHERE slug = 'neck'), 'Élévateur de la scapula', 'neck-levator-scapulae', 'Muscle reliant le cou à l''omoplate', 2),
((SELECT id FROM public.physio_zones WHERE slug = 'neck'), 'SCM', 'neck-scm', 'Muscle latéral du cou', 3),
((SELECT id FROM public.physio_zones WHERE slug = 'neck'), 'Cervicales générales', 'neck-general', 'Exercices pour toute la zone cervicale', 4)
) AS t(zone_id, name, slug, description, ordre)
ON CONFLICT (slug) DO NOTHING;

-- INSERT SUBZONES - BAS DU DOS
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") 
SELECT * FROM (VALUES
((SELECT id FROM public.physio_zones WHERE slug = 'lower-back'), 'Érecteurs spinae', 'lower-back-erector-spinae', 'Muscles profonds du dos', 1),
((SELECT id FROM public.physio_zones WHERE slug = 'lower-back'), 'Carré des lombes', 'lower-back-quadratus', 'Muscle stabilisateur de la colonne', 2),
((SELECT id FROM public.physio_zones WHERE slug = 'lower-back'), 'Psoas', 'lower-back-psoas', 'Muscle fléchisseur profond', 3),
((SELECT id FROM public.physio_zones WHERE slug = 'lower-back'), 'Radiculaire', 'lower-back-radicular', 'Douleur irradiante', 4),
((SELECT id FROM public.physio_zones WHERE slug = 'lower-back'), 'Lombalgie générale', 'lower-back-general', 'Exercices généraux', 5)
) AS t(zone_id, name, slug, description, ordre)
ON CONFLICT (slug) DO NOTHING;

-- INSERT SUBZONES - HAUT DU DOS
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") 
SELECT * FROM (VALUES
((SELECT id FROM public.physio_zones WHERE slug = 'upper-back'), 'Rhomboïdes', 'upper-back-rhomboids', 'Muscles entre les omoplates', 1),
((SELECT id FROM public.physio_zones WHERE slug = 'upper-back'), 'Trapèze moyen/inférieur', 'upper-back-trapezius-mid', 'Muscles du haut du dos', 2),
((SELECT id FROM public.physio_zones WHERE slug = 'upper-back'), 'Grand dorsal', 'upper-back-latissimus', 'Muscle large du dos', 3),
((SELECT id FROM public.physio_zones WHERE slug = 'upper-back'), 'Thoracique', 'upper-back-thoracic', 'Exercices thoraciques', 4)
) AS t(zone_id, name, slug, description, ordre)
ON CONFLICT (slug) DO NOTHING;

-- INSERT SUBZONES - ÉPAULE
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") 
SELECT * FROM (VALUES
((SELECT id FROM public.physio_zones WHERE slug = 'shoulder'), 'Coiffe des rotateurs', 'shoulder-rotator-cuff', 'Muscles stabilisateurs', 1),
((SELECT id FROM public.physio_zones WHERE slug = 'shoulder'), 'Deltoïde antérieur', 'shoulder-anterior-deltoid', 'Partie avant de l''épaule', 2),
((SELECT id FROM public.physio_zones WHERE slug = 'shoulder'), 'Deltoïde postérieur', 'shoulder-posterior-deltoid', 'Partie arrière', 3),
((SELECT id FROM public.physio_zones WHERE slug = 'shoulder'), 'Acromio-claviculaire', 'shoulder-acromioclavicular', 'Articulation AC', 4),
((SELECT id FROM public.physio_zones WHERE slug = 'shoulder'), 'Scapulaire', 'shoulder-scapular', 'Stabilité de l''omoplate', 5)
) AS t(zone_id, name, slug, description, ordre)
ON CONFLICT (slug) DO NOTHING;

-- INSERT SUBZONES - COUDE
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") 
SELECT * FROM (VALUES
((SELECT id FROM public.physio_zones WHERE slug = 'elbow'), 'Épicondylite', 'elbow-epicondylitis', 'Côté externe du coude', 1),
((SELECT id FROM public.physio_zones WHERE slug = 'elbow'), 'Épitrochléite', 'elbow-epitrochleitis', 'Côté interne', 2),
((SELECT id FROM public.physio_zones WHERE slug = 'elbow'), 'Tendon triceps', 'elbow-triceps', 'Tendon du triceps', 3),
((SELECT id FROM public.physio_zones WHERE slug = 'elbow'), 'Tendon biceps', 'elbow-biceps', 'Tendon du biceps', 4)
) AS t(zone_id, name, slug, description, ordre)
ON CONFLICT (slug) DO NOTHING;

-- INSERT SUBZONES - POIGNET
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") 
SELECT * FROM (VALUES
((SELECT id FROM public.physio_zones WHERE slug = 'wrist'), 'Canal carpien', 'wrist-carpal-tunnel', 'Syndrome du canal', 1),
((SELECT id FROM public.physio_zones WHERE slug = 'wrist'), 'Extenseurs', 'wrist-extensors', 'Muscles extenseurs', 2),
((SELECT id FROM public.physio_zones WHERE slug = 'wrist'), 'Fléchisseurs', 'wrist-flexors', 'Muscles fléchisseurs', 3),
((SELECT id FROM public.physio_zones WHERE slug = 'wrist'), 'Mobilité générale', 'wrist-general', 'Exercices généraux', 4)
) AS t(zone_id, name, slug, description, ordre)
ON CONFLICT (slug) DO NOTHING;

-- INSERT SUBZONES - HANCHE
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") 
SELECT * FROM (VALUES
((SELECT id FROM public.physio_zones WHERE slug = 'hip'), 'Psoas/Fléchisseurs', 'hip-psoas', 'Muscles fléchisseurs', 1),
((SELECT id FROM public.physio_zones WHERE slug = 'hip'), 'Fessier moyen', 'hip-glute-medius', 'Stabilisateur de hanche', 2),
((SELECT id FROM public.physio_zones WHERE slug = 'hip'), 'Piriforme', 'hip-piriformis', 'Muscle profond', 3),
((SELECT id FROM public.physio_zones WHERE slug = 'hip'), 'Hanche générale', 'hip-general', 'Exercices généraux', 4)
) AS t(zone_id, name, slug, description, ordre)
ON CONFLICT (slug) DO NOTHING;

-- INSERT SUBZONES - GENOU
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") 
SELECT * FROM (VALUES
((SELECT id FROM public.physio_zones WHERE slug = 'knee'), 'Rotulien', 'knee-patellar', 'Douleur rotulienne', 1),
((SELECT id FROM public.physio_zones WHERE slug = 'knee'), 'Tendon quadricipital', 'knee-quadriceps', 'Tendon du quadriceps', 2),
((SELECT id FROM public.physio_zones WHERE slug = 'knee'), 'Tendon rotulien', 'knee-patellar-tendon', 'Tendon rotulien', 3),
((SELECT id FROM public.physio_zones WHERE slug = 'knee'), 'Ménisque', 'knee-meniscal', 'Lésion méniscale', 4),
((SELECT id FROM public.physio_zones WHERE slug = 'knee'), 'Ligamentaire', 'knee-ligamentous', 'Douleur ligamentaire', 5),
((SELECT id FROM public.physio_zones WHERE slug = 'knee'), 'Général', 'knee-general', 'Exercices généraux', 6)
) AS t(zone_id, name, slug, description, ordre)
ON CONFLICT (slug) DO NOTHING;

-- INSERT SUBZONES - CHEVILLE
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") 
SELECT * FROM (VALUES
((SELECT id FROM public.physio_zones WHERE slug = 'ankle'), 'Tendon d''Achille', 'ankle-achilles', 'Tendon d''Achille', 1),
((SELECT id FROM public.physio_zones WHERE slug = 'ankle'), 'Péroniers', 'ankle-peroneal', 'Muscles latéraux', 2),
((SELECT id FROM public.physio_zones WHERE slug = 'ankle'), 'Entorse', 'ankle-sprain', 'Entorse de cheville', 3),
((SELECT id FROM public.physio_zones WHERE slug = 'ankle'), 'Général', 'ankle-general', 'Exercices généraux', 4)
) AS t(zone_id, name, slug, description, ordre)
ON CONFLICT (slug) DO NOTHING;

-- INSERT SUBZONES - PIED
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") 
SELECT * FROM (VALUES
((SELECT id FROM public.physio_zones WHERE slug = 'foot'), 'Fascia plantaire', 'foot-plantar-fascia', 'Voûte plantaire', 1),
((SELECT id FROM public.physio_zones WHERE slug = 'foot'), 'Métatarsalgie', 'foot-metatarsalgia', 'Avant du pied', 2),
((SELECT id FROM public.physio_zones WHERE slug = 'foot'), 'Orteils', 'foot-toes', 'Exercices orteils', 3)
) AS t(zone_id, name, slug, description, ordre)
ON CONFLICT (slug) DO NOTHING;

-- INSERT PLACEHOLDER EXERCISES FOR ALL SUBZONES
-- Note: In production, this would be populated with 400+ exercises from a data source
-- For now, we'll insert 2-3 key exercises per subzone as a foundation

DELETE FROM public.physio_exercises WHERE subzone_id IN (SELECT id FROM public.physio_subzones);

INSERT INTO public.physio_exercises (subzone_id, name, name_en, type, duration, description, steps, tips, precaution, source, "ordre") 
SELECT 
  sz.id,
  'Exercice d''étirement',
  'Stretch Exercise',
  'etirement',
  '2 min',
  'Étirement doux et progressif pour cette zone',
  ARRAY['Prendre une position confortable', 'Effectuer l''étirement lentement', 'Maintenir 20-30 secondes', 'Revenir lentement', 'Répéter 2-3 fois'],
  'Respirer profondément, ne pas forcer',
  'Pas de douleur aigüe',
  'NHS UK',
  1
FROM public.physio_subzones sz
ORDER BY sz.id;

INSERT INTO public.physio_exercises (subzone_id, name, name_en, type, duration, description, steps, tips, precaution, source, "ordre") 
SELECT 
  sz.id,
  'Renforcement progressif',
  'Progressive Strengthening',
  'renforcement',
  '5 min',
  'Renforcement musculaire adapté à cette zone',
  ARRAY['Prendre position', 'Contraction progressive', 'Maintenir 5 secondes', 'Relâcher lentement', 'Répéter 10 fois'],
  'Augmentation progressive de l''effort',
  'Pas de douleur aigüe',
  'OPPQ',
  2
FROM public.physio_subzones sz
ORDER BY sz.id;

INSERT INTO public.physio_exercises (subzone_id, name, name_en, type, duration, description, steps, tips, precaution, source, "ordre") 
SELECT 
  sz.id,
  'Mobilité active',
  'Active Mobility',
  'mobilite',
  '3 min',
  'Mouvements actifs pour la mobilité de cette zone',
  ARRAY['Prendre position stable', 'Mouvement lent et contrôlé', 'Amplitude complète', 'Maintenir la fluidité', 'Répéter 8-10 fois'],
  'Mouvements fluides sans à-coups',
  'Pas d''excès de mobilité',
  'AQP',
  3
FROM public.physio_subzones sz
ORDER BY sz.id;

