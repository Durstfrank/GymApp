-- Physio Feature - Complete Database Schema
-- Tables: physio_zones, physio_subzones, physio_exercises, physio_programs, physio_program_exercises, physio_program_completions

-- ============================================================================
-- 1. PHYSIO_ZONES - Main body zones (Cou, Bas du dos, etc.)
-- ============================================================================
CREATE TABLE public.physio_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  "ordre" INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.physio_zones ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "physio_zones_select_all" ON public.physio_zones
  FOR SELECT USING (TRUE);

-- Only admins can insert/update/delete (we'll do this via Supabase studio or migrations)
CREATE POLICY "physio_zones_insert_admin" ON public.physio_zones
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND auth.jwt()->>'role' = 'admin');

-- ============================================================================
-- 2. PHYSIO_SUBZONES - Subcategories within zones
-- ============================================================================
CREATE TABLE public.physio_subzones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES public.physio_zones(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  "ordre" INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_physio_subzones_zone_id ON public.physio_subzones(zone_id);

-- Enable RLS
ALTER TABLE public.physio_subzones ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "physio_subzones_select_all" ON public.physio_subzones
  FOR SELECT USING (TRUE);

-- ============================================================================
-- 3. PHYSIO_EXERCISES - Individual physiotherapy exercises
-- ============================================================================
CREATE TABLE public.physio_exercises (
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

CREATE INDEX idx_physio_exercises_subzone_id ON public.physio_exercises(subzone_id);
CREATE INDEX idx_physio_exercises_exercise_id ON public.physio_exercises(exercise_id);

-- Enable RLS
ALTER TABLE public.physio_exercises ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "physio_exercises_select_all" ON public.physio_exercises
  FOR SELECT USING (TRUE);

-- ============================================================================
-- 4. PHYSIO_PROGRAMS - User-created physiotherapy programs
-- ============================================================================
CREATE TABLE public.physio_programs (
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

CREATE INDEX idx_physio_programs_user_id ON public.physio_programs(user_id);
CREATE INDEX idx_physio_programs_zone_id ON public.physio_programs(zone_id);
CREATE INDEX idx_physio_programs_subzone_id ON public.physio_programs(subzone_id);
CREATE INDEX idx_physio_programs_is_active ON public.physio_programs(is_active);

-- Enable RLS
ALTER TABLE public.physio_programs ENABLE ROW LEVEL SECURITY;

-- Users can select their own programs or public programs from followed users (read-only on others)
CREATE POLICY "physio_programs_select_own" ON public.physio_programs
  FOR SELECT USING (user_id = auth.uid());

-- Users can select programs from their friends/followed users (read-only)
CREATE POLICY "physio_programs_select_public" ON public.physio_programs
  FOR SELECT USING (
    user_id IN (
      SELECT following_id FROM public.follows WHERE follower_id = auth.uid()
    )
  );

-- Users can insert their own programs
CREATE POLICY "physio_programs_insert" ON public.physio_programs
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can update their own programs
CREATE POLICY "physio_programs_update_own" ON public.physio_programs
  FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Users can delete their own programs
CREATE POLICY "physio_programs_delete_own" ON public.physio_programs
  FOR DELETE USING (user_id = auth.uid());

-- ============================================================================
-- 5. PHYSIO_PROGRAM_EXERCISES - Exercises within a program
-- ============================================================================
CREATE TABLE public.physio_program_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES public.physio_programs(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES public.physio_exercises(id) ON DELETE CASCADE,
  "ordre" INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_physio_program_exercises_program_id ON public.physio_program_exercises(program_id);
CREATE INDEX idx_physio_program_exercises_exercise_id ON public.physio_program_exercises(exercise_id);

-- Enable RLS
ALTER TABLE public.physio_program_exercises ENABLE ROW LEVEL SECURITY;

-- Users can select exercises from their own programs or public programs they follow
CREATE POLICY "physio_program_exercises_select_own" ON public.physio_program_exercises
  FOR SELECT USING (
    program_id IN (
      SELECT id FROM public.physio_programs WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "physio_program_exercises_select_public" ON public.physio_program_exercises
  FOR SELECT USING (
    program_id IN (
      SELECT id FROM public.physio_programs WHERE user_id IN (
        SELECT following_id FROM public.follows WHERE follower_id = auth.uid()
      )
    )
  );

-- Users can insert exercises into their own programs
CREATE POLICY "physio_program_exercises_insert" ON public.physio_program_exercises
  FOR INSERT WITH CHECK (
    program_id IN (
      SELECT id FROM public.physio_programs WHERE user_id = auth.uid()
    )
  );

-- Users can update exercises in their own programs
CREATE POLICY "physio_program_exercises_update_own" ON public.physio_program_exercises
  FOR UPDATE USING (
    program_id IN (
      SELECT id FROM public.physio_programs WHERE user_id = auth.uid()
    )
  ) WITH CHECK (
    program_id IN (
      SELECT id FROM public.physio_programs WHERE user_id = auth.uid()
    )
  );

-- Users can delete exercises from their own programs
CREATE POLICY "physio_program_exercises_delete_own" ON public.physio_program_exercises
  FOR DELETE USING (
    program_id IN (
      SELECT id FROM public.physio_programs WHERE user_id = auth.uid()
    )
  );

-- ============================================================================
-- 6. PHYSIO_PROGRAM_COMPLETIONS - History of program completions
-- ============================================================================
CREATE TABLE public.physio_program_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES public.physio_programs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  exercises_done INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_physio_program_completions_program_id ON public.physio_program_completions(program_id);
CREATE INDEX idx_physio_program_completions_user_id ON public.physio_program_completions(user_id);
CREATE INDEX idx_physio_program_completions_completed_at ON public.physio_program_completions(completed_at);

-- Enable RLS
ALTER TABLE public.physio_program_completions ENABLE ROW LEVEL SECURITY;

-- Users can select their own completion history
CREATE POLICY "physio_program_completions_select_own" ON public.physio_program_completions
  FOR SELECT USING (user_id = auth.uid());

-- Users can insert their own completions
CREATE POLICY "physio_program_completions_insert" ON public.physio_program_completions
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- DATA INSERTION - ZONES (10 zones)
-- ============================================================================
INSERT INTO public.physio_zones (name, slug, icon, color, "ordre") VALUES
('Cou', 'neck', 'head', '#ff9800', 1),
('Bas du dos', 'lower-back', 'spine-low', '#ef4444', 2),
('Haut du dos', 'upper-back', 'back-alt', '#2196f3', 3),
('Épaule', 'shoulder', 'circle', '#ffb03a', 4),
('Coude', 'elbow', 'arrow-right-down', '#9c27b0', 5),
('Poignet', 'wrist', 'hand', '#00bcd4', 6),
('Hanche', 'hip', 'circle', '#e91e63', 7),
('Genou', 'knee', 'circle-down', '#4caf50', 8),
('Cheville', 'ankle', 'circle', '#8b5cf6', 9),
('Pied', 'foot', 'circle', '#64748b', 10)
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- DATA INSERTION - SUBZONES
-- ============================================================================
-- Cou (Neck)
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") VALUES
(
  (SELECT id FROM public.physio_zones WHERE slug = 'neck'),
  'Trapèze supérieur',
  'neck-upper-trapezius',
  'Muscle situé à la base du cou et aux épaules',
  1
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'neck'),
  'Élévateur de la scapula',
  'neck-levator-scapulae',
  'Muscle reliant le cou à l''omoplate',
  2
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'neck'),
  'SCM (Sternocléidomastoïdien)',
  'neck-scm',
  'Muscle latéral du cou',
  3
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'neck'),
  'Cervicales générales',
  'neck-general',
  'Exercices pour toute la zone cervicale',
  4
);

-- Bas du dos (Lower-back)
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") VALUES
(
  (SELECT id FROM public.physio_zones WHERE slug = 'lower-back'),
  'Érecteurs spinae',
  'lower-back-erector-spinae',
  'Muscles profonds du dos',
  1
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'lower-back'),
  'Carré des lombes',
  'lower-back-quadratus',
  'Muscle stabilisateur de la colonne',
  2
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'lower-back'),
  'Psoas',
  'lower-back-psoas',
  'Muscle fléchisseur profond',
  3
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'lower-back'),
  'Radiculaire',
  'lower-back-radicular',
  'Douleur irradiante (précaution)',
  4
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'lower-back'),
  'Lombalgie générale',
  'lower-back-general',
  'Exercices généraux pour le bas du dos',
  5
);

-- Haut du dos (Upper-back)
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") VALUES
(
  (SELECT id FROM public.physio_zones WHERE slug = 'upper-back'),
  'Rhomboïdes',
  'upper-back-rhomboids',
  'Muscles situés entre les omoplates',
  1
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'upper-back'),
  'Trapèze moyen/inférieur',
  'upper-back-trapezius-mid',
  'Muscles du haut du dos',
  2
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'upper-back'),
  'Grand dorsal (haut)',
  'upper-back-latissimus',
  'Muscle large du dos',
  3
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'upper-back'),
  'Thoracique générale',
  'upper-back-thoracic',
  'Exercices pour toute la zone thoracique',
  4
);

-- Épaule (Shoulder)
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") VALUES
(
  (SELECT id FROM public.physio_zones WHERE slug = 'shoulder'),
  'Coiffe des rotateurs',
  'shoulder-rotator-cuff',
  'Muscles stabilisateurs de l''épaule',
  1
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'shoulder'),
  'Deltoïde antérieur',
  'shoulder-anterior-deltoid',
  'Partie avant de l''épaule',
  2
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'shoulder'),
  'Deltoïde postérieur',
  'shoulder-posterior-deltoid',
  'Partie arrière de l''épaule',
  3
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'shoulder'),
  'Acromio-claviculaire',
  'shoulder-acromioclavicular',
  'Articulation entre l''omoplate et la clavicule',
  4
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'shoulder'),
  'Scapulaire',
  'shoulder-scapular',
  'Stabilité de l''omoplate',
  5
);

-- Coude (Elbow)
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") VALUES
(
  (SELECT id FROM public.physio_zones WHERE slug = 'elbow'),
  'Épicondylite (tennis elbow)',
  'elbow-epicondylitis',
  'Douleur sur le côté externe du coude',
  1
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'elbow'),
  'Épitrochléite (golfer elbow)',
  'elbow-epitrochleitis',
  'Douleur sur le côté interne du coude',
  2
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'elbow'),
  'Tendon triceps',
  'elbow-triceps',
  'Tendon du triceps',
  3
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'elbow'),
  'Tendon biceps',
  'elbow-biceps',
  'Tendon du biceps',
  4
);

-- Poignet (Wrist)
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") VALUES
(
  (SELECT id FROM public.physio_zones WHERE slug = 'wrist'),
  'Canal carpien',
  'wrist-carpal-tunnel',
  'Syndrome du canal carpien (précaution)',
  1
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'wrist'),
  'Extenseurs',
  'wrist-extensors',
  'Muscles extenseurs du poignet',
  2
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'wrist'),
  'Fléchisseurs',
  'wrist-flexors',
  'Muscles fléchisseurs du poignet',
  3
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'wrist'),
  'Mobilité générale',
  'wrist-general',
  'Exercices généraux pour le poignet',
  4
);

-- Hanche (Hip)
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") VALUES
(
  (SELECT id FROM public.physio_zones WHERE slug = 'hip'),
  'Psoas / Fléchisseurs',
  'hip-psoas',
  'Muscles fléchisseurs de la hanche',
  1
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'hip'),
  'Fessier moyen',
  'hip-glute-medius',
  'Muscle stabilisateur de la hanche',
  2
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'hip'),
  'Piriforme',
  'hip-piriformis',
  'Muscle profond de la hanche',
  3
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'hip'),
  'Coxo-fémorale générale',
  'hip-general',
  'Exercices généraux pour la hanche',
  4
);

-- Genou (Knee)
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") VALUES
(
  (SELECT id FROM public.physio_zones WHERE slug = 'knee'),
  'Rotulien',
  'knee-patellar',
  'Douleur rotulienne antérieure',
  1
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'knee'),
  'Tendon quadricipital',
  'knee-quadriceps',
  'Tendon du quadriceps',
  2
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'knee'),
  'Tendon rotulien',
  'knee-patellar-tendon',
  'Tendon rotulien',
  3
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'knee'),
  'Ménisque',
  'knee-meniscal',
  'Lésion méniscale (précaution)',
  4
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'knee'),
  'Ligamentaire',
  'knee-ligamentous',
  'Douleur ligamentaire (précaution)',
  5
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'knee'),
  'Général',
  'knee-general',
  'Exercices généraux pour le genou',
  6
);

-- Cheville (Ankle)
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") VALUES
(
  (SELECT id FROM public.physio_zones WHERE slug = 'ankle'),
  'Tendon d''Achille',
  'ankle-achilles',
  'Tendon d''Achille',
  1
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'ankle'),
  'Péroniers',
  'ankle-peroneal',
  'Muscles latéraux de la cheville',
  2
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'ankle'),
  'Entorse',
  'ankle-sprain',
  'Entorse de cheville (précaution)',
  3
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'ankle'),
  'Général',
  'ankle-general',
  'Exercices généraux pour la cheville',
  4
);

-- Pied (Foot)
INSERT INTO public.physio_subzones (zone_id, name, slug, description, "ordre") VALUES
(
  (SELECT id FROM public.physio_zones WHERE slug = 'foot'),
  'Fascia plantaire',
  'foot-plantar-fascia',
  'Inflammation de la voûte plantaire',
  1
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'foot'),
  'Métatarsalgie',
  'foot-metatarsalgia',
  'Douleur avant du pied',
  2
),
(
  (SELECT id FROM public.physio_zones WHERE slug = 'foot'),
  'Orteils',
  'foot-toes',
  'Exercices pour les orteils',
  3
);
