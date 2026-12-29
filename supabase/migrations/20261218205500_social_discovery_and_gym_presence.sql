alter table public.profiles
  add column if not exists gym_presence_visible boolean not null default true;

create table if not exists public.gym_presence (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  place_id uuid not null references public.places(id) on delete cascade,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists gym_presence_place_expiry_idx
  on public.gym_presence (place_id, expires_at);

alter table public.gym_presence enable row level security;

drop policy if exists "Members can manage their own gym presence" on public.gym_presence;
create policy "Members can manage their own gym presence"
  on public.gym_presence for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.gym_presence to authenticated;

create or replace function public.get_gym_presence(p_place_id uuid)
returns table (user_id uuid, display_name text, username text, avatar_url text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.gym_presence own_presence
    where own_presence.user_id = auth.uid()
      and own_presence.place_id = p_place_id
      and own_presence.expires_at > pg_catalog.now()
  ) then
    raise exception 'Check in at this gym to see who is here';
  end if;

  return query
  select profile.id, profile.display_name, profile.username, profile.avatar_url
  from public.gym_presence presence
  join public.profiles profile on profile.id = presence.user_id
  where presence.place_id = p_place_id
    and presence.user_id <> auth.uid()
    and presence.expires_at > pg_catalog.now()
    and profile.gym_presence_visible = true
  order by presence.started_at;
end;
$$;

revoke all on function public.get_gym_presence(uuid) from public, anon;
grant execute on function public.get_gym_presence(uuid) to authenticated;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create schema if not exists extensions;

create extension if not exists pgcrypto with schema extensions;

create table if not exists private.contact_match_secret (
  singleton boolean primary key default true check (singleton),
  secret bytea not null
);

insert into private.contact_match_secret (singleton, secret)
values (true, extensions.gen_random_bytes(32))
on conflict (singleton) do nothing;

create table if not exists private.contact_email_lookup (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  email_hmac bytea unique,
  discoverable boolean not null default false
);

alter table private.contact_email_lookup enable row level security;
revoke all on private.contact_match_secret, private.contact_email_lookup from public, anon, authenticated;

create or replace function public.sync_my_contact_email()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  account_email text;
  match_secret bytea;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select account.email into account_email
  from auth.users account
  where account.id = current_user_id;

  select secret.secret into match_secret
  from private.contact_match_secret secret
  where secret.singleton = true;

  insert into private.contact_email_lookup (user_id, email_hmac)
  values (
    current_user_id,
    case when account_email is null then null
      else extensions.hmac(
        pg_catalog.convert_to(pg_catalog.lower(pg_catalog.btrim(account_email)), 'UTF8'),
        match_secret,
        'sha256'
      )
    end
  )
  on conflict (user_id) do update
    set email_hmac = excluded.email_hmac;
end;
$$;

create or replace function public.set_my_contact_discoverable(p_visible boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.sync_my_contact_email();
  if p_visible and not exists (
    select 1
    from private.contact_email_lookup lookup
    where lookup.user_id = auth.uid()
      and lookup.email_hmac is not null
  ) then
    raise exception 'An email address is required for contact discovery';
  end if;
  update private.contact_email_lookup
  set discoverable = p_visible
  where user_id = auth.uid();
end;
$$;

create or replace function public.get_my_contact_discoverable()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_discoverable boolean;
begin
  perform public.sync_my_contact_email();
  select lookup.discoverable into is_discoverable
  from private.contact_email_lookup lookup
  where lookup.user_id = auth.uid();
  return coalesce(is_discoverable, false);
end;
$$;

create or replace function public.find_contact_members(p_emails text[])
returns table (id uuid, display_name text, username text, avatar_url text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  match_secret bytea;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  if coalesce(pg_catalog.cardinality(p_emails), 0) > 250 then
    raise exception 'Select no more than 250 email addresses at a time';
  end if;

  select secret.secret into match_secret
  from private.contact_match_secret secret
  where secret.singleton = true;

  return query
  select profile.id, profile.display_name, profile.username, profile.avatar_url
  from private.contact_email_lookup lookup
  join public.profiles profile on profile.id = lookup.user_id
  where lookup.user_id <> current_user_id
    and lookup.discoverable = true
    and lookup.email_hmac = any (
      array(
        select distinct extensions.hmac(
          pg_catalog.convert_to(pg_catalog.lower(pg_catalog.btrim(candidate.email)), 'UTF8'),
          match_secret,
          'sha256'
        )
        from pg_catalog.unnest(p_emails) as candidate(email)
        where candidate.email is not null and pg_catalog.btrim(candidate.email) <> ''
      )
    );
end;
$$;

revoke all on function public.sync_my_contact_email() from public, anon;
revoke all on function public.set_my_contact_discoverable(boolean) from public, anon;
revoke all on function public.get_my_contact_discoverable() from public, anon;
revoke all on function public.find_contact_members(text[]) from public, anon;
grant execute on function public.sync_my_contact_email() to authenticated;
grant execute on function public.set_my_contact_discoverable(boolean) to authenticated;
grant execute on function public.get_my_contact_discoverable() to authenticated;
grant execute on function public.find_contact_members(text[]) to authenticated;
