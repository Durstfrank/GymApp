alter table public.likes
  add column if not exists reaction text not null default '❤️';

do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conrelid = 'public.likes'::regclass and conname = 'likes_reaction_valid'
  ) then
    alter table public.likes add constraint likes_reaction_valid
      check (reaction in ('❤️', '🔥', '💪', '😂'));
  end if;
end;
$$;

drop policy if exists likes_update_own_reaction on public.likes;
create policy likes_update_own_reaction on public.likes for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke update on public.likes from authenticated;
grant update (reaction) on public.likes to authenticated;

create table if not exists public.saved_posts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create index if not exists saved_posts_post_id_idx on public.saved_posts (post_id);
create index if not exists saved_posts_user_created_idx on public.saved_posts (user_id, created_at desc);
alter table public.saved_posts enable row level security;
revoke all on public.saved_posts from public, anon, authenticated;
grant select, insert, delete on public.saved_posts to authenticated;

drop policy if exists saved_posts_select_own on public.saved_posts;
create policy saved_posts_select_own on public.saved_posts for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists saved_posts_insert_own on public.saved_posts;
create policy saved_posts_insert_own on public.saved_posts for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists saved_posts_delete_own on public.saved_posts;
create policy saved_posts_delete_own on public.saved_posts for delete to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.get_post_reaction_summary(p_post_ids uuid[])
returns table (post_id uuid, heart bigint, fire bigint, muscle bigint, laugh bigint, own_reaction text)
language sql
stable
security invoker
set search_path = ''
as $$
  select l.post_id,
    count(*) filter (where l.reaction = '❤️'),
    count(*) filter (where l.reaction = '🔥'),
    count(*) filter (where l.reaction = '💪'),
    count(*) filter (where l.reaction = '😂'),
    max(l.reaction) filter (where l.user_id = (select auth.uid()))
  from public.likes l
  where l.post_id = any (p_post_ids)
  group by l.post_id;
$$;

revoke all on function public.get_post_reaction_summary(uuid[]) from public, anon;
grant execute on function public.get_post_reaction_summary(uuid[]) to authenticated;