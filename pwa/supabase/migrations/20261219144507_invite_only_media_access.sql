create or replace function private.is_invited_axia_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.invite_codes invite
      where invite.used_by = auth.uid()
    );
$$;

revoke all on function private.is_invited_axia_user() from public, anon, authenticated;
grant execute on function private.is_invited_axia_user() to authenticated;

create or replace function private.can_read_axia_media(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_invited_axia_user() and (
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
grant execute on function private.can_read_axia_media(text) to authenticated;

drop policy if exists "Axia members can upload media to their own folder" on storage.objects;
create policy "Axia members can upload media to their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'media'
    and private.is_invited_axia_user()
    and (storage.foldername(name))[2] = auth.uid()::text
  );