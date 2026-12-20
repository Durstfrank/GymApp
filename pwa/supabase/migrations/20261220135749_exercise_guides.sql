alter table public.exercises
  add column if not exists description text,
  add column if not exists steps text[],
  add column if not exists tips text,
  add column if not exists muscles_cibles text[];