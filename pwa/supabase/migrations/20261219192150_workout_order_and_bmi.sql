alter table public.profiles
  add column if not exists weight_kg numeric,
  add column if not exists height_cm numeric,
  add column if not exists bmi numeric;

alter table public.workout_sets
  add column if not exists exercise_order integer;