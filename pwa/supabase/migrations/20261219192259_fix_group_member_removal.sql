create or replace function public.manage_group_member(p_conversation_id uuid, p_user_id uuid, p_add boolean)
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
