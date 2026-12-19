create table if not exists public.axia_healthcheck (
  id smallint primary key check (id = 1)
);

insert into public.axia_healthcheck (id)
values (1)
on conflict (id) do nothing;

alter table public.axia_healthcheck enable row level security;

revoke all on table public.axia_healthcheck from public, anon, authenticated;
grant usage on schema public to anon;
grant select on table public.axia_healthcheck to anon;

drop policy if exists "Anonymous can read Axia healthcheck" on public.axia_healthcheck;
create policy "Anonymous can read Axia healthcheck"
  on public.axia_healthcheck
  for select
  to anon
  using (id = 1);