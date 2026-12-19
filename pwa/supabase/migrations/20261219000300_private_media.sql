insert into storage.buckets (id, name, public)
values ('media', 'media', false)
on conflict (id) do update set public = false;

update public.posts
set photo_url = pg_catalog.regexp_replace(
  pg_catalog.split_part(photo_url, '?', 1),
  '^https?://[^/]+/storage/v1/object/(public|sign)/media/',
  '',
  'i'
)
where photo_url ~* '^https?://[^/]+/storage/v1/object/(public|sign)/media/';

update public.posts
set selfie_url = pg_catalog.regexp_replace(
  pg_catalog.split_part(selfie_url, '?', 1),
  '^https?://[^/]+/storage/v1/object/(public|sign)/media/',
  '',
  'i'
)
where selfie_url ~* '^https?://[^/]+/storage/v1/object/(public|sign)/media/';

update public.stories
set media_url = pg_catalog.regexp_replace(
  pg_catalog.split_part(media_url, '?', 1),
  '^https?://[^/]+/storage/v1/object/(public|sign)/media/',
  '',
  'i'
)
where media_url ~* '^https?://[^/]+/storage/v1/object/(public|sign)/media/';

update public.stories
set selfie_url = pg_catalog.regexp_replace(
  pg_catalog.split_part(selfie_url, '?', 1),
  '^https?://[^/]+/storage/v1/object/(public|sign)/media/',
  '',
  'i'
)
where selfie_url ~* '^https?://[^/]+/storage/v1/object/(public|sign)/media/';

update public.messages
set image_url = pg_catalog.regexp_replace(
  pg_catalog.split_part(image_url, '?', 1),
  '^https?://[^/]+/storage/v1/object/(public|sign)/media/',
  '',
  'i'
)
where image_url ~* '^https?://[^/]+/storage/v1/object/(public|sign)/media/';

update public.messages
set selfie_url = pg_catalog.regexp_replace(
  pg_catalog.split_part(selfie_url, '?', 1),
  '^https?://[^/]+/storage/v1/object/(public|sign)/media/',
  '',
  'i'
)
where selfie_url ~* '^https?://[^/]+/storage/v1/object/(public|sign)/media/';

update public.profiles
set avatar_url = pg_catalog.regexp_replace(
  pg_catalog.split_part(avatar_url, '?', 1),
  '^https?://[^/]+/storage/v1/object/(public|sign)/media/',
  '',
  'i'
)
where avatar_url ~* '^https?://[^/]+/storage/v1/object/(public|sign)/media/';

create or replace function private.can_read_axia_media(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and (
    exists (
      select 1 from public.posts post
      where post.photo_url = p_name or post.selfie_url = p_name
    )
    or exists (
      select 1 from public.stories story
      where story.expires_at > pg_catalog.now()
        and (story.media_url = p_name or story.selfie_url = p_name)
    )
    or exists (
      select 1 from public.profiles profile
      where profile.avatar_url = p_name
    )
    or exists (
      select 1 from public.messages message
      where (message.sender_id = auth.uid() or message.recipient_id = auth.uid())
        and (message.image_url = p_name or message.selfie_url = p_name)
    )
  );
$$;
revoke all on function private.can_read_axia_media(text) from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.can_read_axia_media(text) to authenticated;

drop policy if exists "Axia members can read referenced media" on storage.objects;
create policy "Axia members can read referenced media"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'media'
    and private.can_read_axia_media(name)
  );

drop policy if exists "Axia private media access guard" on storage.objects;
create policy "Axia private media access guard"
  on storage.objects as restrictive for select
  to authenticated
  using (bucket_id <> 'media' or private.can_read_axia_media(name));

drop policy if exists "Axia private media blocks anonymous reads" on storage.objects;
create policy "Axia private media blocks anonymous reads"
  on storage.objects as restrictive for select
  to anon
  using (bucket_id <> 'media');

drop policy if exists "Axia members can upload media to their own folder" on storage.objects;
create policy "Axia members can upload media to their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
