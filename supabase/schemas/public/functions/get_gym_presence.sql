CREATE OR REPLACE FUNCTION public.get_gym_presence (
  p_place_id uuid
)
  RETURNS TABLE (
    user_id      uuid,
    display_name text,
    username     text,
    avatar_url   text
  )
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1 from public.gym_presence own_presence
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
    and profile.gym_presence_visible
  order by presence.started_at;
end;
$function$;

REVOKE ALL ON FUNCTION "public"."get_gym_presence"(uuid) FROM PUBLIC, "anon", "service_role";

GRANT EXECUTE ON FUNCTION "public"."get_gym_presence"(uuid) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."get_gym_presence"(uuid) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."get_gym_presence"(uuid) TO "postgres";
