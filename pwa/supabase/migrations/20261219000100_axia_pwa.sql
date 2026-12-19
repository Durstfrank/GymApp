alter table public.profiles
  add column if not exists bench_1rm numeric not null default 0,
  add column if not exists deadlift_1rm numeric not null default 0,
  add column if not exists squat_1rm numeric not null default 0,
  add column if not exists gym_presence_visible boolean not null default true;

alter table public.stories
  add column if not exists selfie_url text,
  add column if not exists media_type text not null default 'image';

create table if not exists public.invite_codes (
  code text primary key,
  used_by uuid unique references auth.users(id) on delete set null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.invite_codes enable row level security;
revoke all on public.invite_codes from public, anon, authenticated;

insert into public.invite_codes (code) values
  ('AXIA-EF72-0337'),
  ('AXIA-61F6-7683'),
  ('AXIA-8D01-1FD4'),
  ('AXIA-51D7-C542'),
  ('AXIA-2307-6C01'),
  ('AXIA-99D1-A0D4'),
  ('AXIA-43B6-9DA9'),
  ('AXIA-90E2-5ADC'),
  ('AXIA-CE58-7380'),
  ('AXIA-0E66-D55E'),
  ('AXIA-7A29-006C'),
  ('AXIA-CA8B-496A'),
  ('AXIA-749F-DE71'),
  ('AXIA-84F5-8D49'),
  ('AXIA-240B-8BEF')
on conflict (code) do nothing;

create or replace function public.check_invite_code(p_code text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.invite_codes invite
    where invite.code = pg_catalog.upper(pg_catalog.btrim(p_code))
      and invite.used_by is null
  );
$$;

revoke all on function public.check_invite_code(text) from public;
grant execute on function public.check_invite_code(text) to anon, authenticated;

create or replace function public.consume_axia_invite_on_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  invitation_code text;
  consumed_code text;
begin
  invitation_code := pg_catalog.upper(pg_catalog.btrim(new.raw_user_meta_data ->> 'invite_code'));
  if invitation_code is null or invitation_code = '' then
    raise exception 'An Axia invitation code is required';
  end if;

  update public.invite_codes
  set used_by = new.id, used_at = pg_catalog.now()
  where code = invitation_code
    and used_by is null
  returning code into consumed_code;

  if consumed_code is null then
    raise exception 'Invalid or already used Axia invitation code';
  end if;

  return new;
end;
$$;

revoke all on function public.consume_axia_invite_on_signup() from public, anon, authenticated;
drop trigger if exists require_axia_invite_code on auth.users;
create trigger require_axia_invite_code
  after insert on auth.users
  for each row execute function public.consume_axia_invite_on_signup();

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null default '',
  image_url text,
  selfie_url text,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint axia_messages_not_self check (sender_id <> recipient_id),
  constraint axia_messages_have_content check (
    pg_catalog.length(pg_catalog.btrim(body)) > 0
    or image_url is not null
    or selfie_url is not null
  )
);

create index if not exists axia_messages_sender_created_idx
  on public.messages (sender_id, created_at desc);
create index if not exists axia_messages_recipient_created_idx
  on public.messages (recipient_id, created_at desc);

alter table public.messages enable row level security;

drop policy if exists "Axia members can read their messages" on public.messages;
create policy "Axia members can read their messages"
  on public.messages for select
  to authenticated
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

drop policy if exists "Axia members can send messages as themselves" on public.messages;
create policy "Axia members can send messages as themselves"
  on public.messages for insert
  to authenticated
  with check (auth.uid() = sender_id and sender_id <> recipient_id);

drop policy if exists "Axia recipients can mark messages read" on public.messages;
create policy "Axia recipients can mark messages read"
  on public.messages for update
  to authenticated
  using (auth.uid() = recipient_id)
  with check (auth.uid() = recipient_id);

grant select, insert on public.messages to authenticated;
grant update (read_at) on public.messages to authenticated;
