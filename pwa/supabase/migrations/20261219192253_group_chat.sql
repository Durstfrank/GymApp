create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 80),
  is_group boolean not null default true check (is_group),
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (conversation_id, user_id)
);
create index conversation_members_user_idx on public.conversation_members (user_id, conversation_id);

alter table public.messages add column conversation_id uuid references public.conversations(id) on delete cascade;
alter table public.messages alter column recipient_id drop not null;
alter table public.messages add constraint messages_direct_or_group
  check ((conversation_id is null and recipient_id is not null) or (conversation_id is not null and recipient_id is null));
create index messages_conversation_created_idx on public.messages (conversation_id, created_at desc) where conversation_id is not null;

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create function private.is_conversation_member(p_conversation_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1 from public.conversation_members m
    where m.conversation_id = p_conversation_id and m.user_id = auth.uid()
  );
$$;
revoke all on function private.is_conversation_member(uuid) from public, anon;
grant execute on function private.is_conversation_member(uuid) to authenticated;

alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
grant select on public.conversations, public.conversation_members to authenticated;

create policy "Group members can see conversations" on public.conversations
  for select to authenticated using (private.is_conversation_member(id));
create policy "Group members can see members" on public.conversation_members
  for select to authenticated using (private.is_conversation_member(conversation_id));
drop policy "Axia members can read their messages" on public.messages;
create policy "Axia members can read their messages" on public.messages
  for select to authenticated using (
    conversation_id is null and ((select auth.uid()) = sender_id or (select auth.uid()) = recipient_id)
  );
create policy "Group members can read messages" on public.messages
  for select to authenticated using (conversation_id is not null and private.is_conversation_member(conversation_id));
create policy "Group members can send messages" on public.messages
  for insert to authenticated with check (
    conversation_id is not null and recipient_id is null and sender_id = (select auth.uid())
    and read_at is null and private.is_conversation_member(conversation_id)
  );

create function public.create_group_conversation(p_name text, p_members uuid[])
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  group_id uuid;
begin
  if caller is null then raise exception 'Authentication required'; end if;
  if length(btrim(p_name)) not between 1 and 80 then raise exception 'Invalid group name'; end if;
  if coalesce(cardinality(p_members), 0) < 2 or cardinality(p_members) > 50 then raise exception 'Choose 2 to 50 friends'; end if;
  if exists (
    select 1 from unnest(p_members) member_id
    where member_id is null or member_id = caller or not exists (
      select 1 from public.follows f where f.follower_id = caller and f.following_id = member_id
    )
  ) then raise exception 'All members must be followed by the creator'; end if;
  if (select count(distinct member_id) from unnest(p_members) member_id) <> cardinality(p_members) then raise exception 'Duplicate members'; end if;
  insert into public.conversations (name, created_by) values (btrim(p_name), caller) returning id into group_id;
  insert into public.conversation_members (conversation_id, user_id)
    select group_id, member_id from unnest(array_append(p_members, caller)) member_id;
  return group_id;
end;
$$;
revoke all on function public.create_group_conversation(text, uuid[]) from public, anon;
grant execute on function public.create_group_conversation(text, uuid[]) to authenticated;

create function public.manage_group_member(p_conversation_id uuid, p_user_id uuid, p_add boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare caller uuid := auth.uid();
begin
  if caller is null or not exists (
    select 1 from public.conversations c where c.id = p_conversation_id and c.created_by = caller
  ) then raise exception 'Only the group creator can manage members'; end if;
  if p_user_id is null or p_user_id = caller then raise exception 'Invalid member'; end if;
  if p_add then
    if not exists (select 1 from public.follows f where f.follower_id = caller and f.following_id = p_user_id) then
      raise exception 'The member must be followed by the creator';
    end if;
    insert into public.conversation_members (conversation_id, user_id) values (p_conversation_id, p_user_id)
      on conflict do nothing;
  else
    delete from public.conversation_members where conversation_id = p_conversation_id and user_id = p_user_id;
  end if;
end;
$$;
revoke all on function public.manage_group_member(uuid, uuid, boolean) from public, anon;
grant execute on function public.manage_group_member(uuid, uuid, boolean) to authenticated;

create table public.user_presence (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  status text not null check (status in ('online', 'workout', 'offline')),
  last_seen timestamptz not null default now()
);
alter table public.user_presence enable row level security;
grant select, insert, update on public.user_presence to authenticated;
create policy "Members can update own presence" on public.user_presence
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Followed members can be seen" on public.user_presence
  for select to authenticated using (
    exists (select 1 from public.follows f where f.follower_id = (select auth.uid()) and f.following_id = user_presence.user_id)
  );