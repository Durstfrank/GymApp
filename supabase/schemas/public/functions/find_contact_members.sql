CREATE OR REPLACE FUNCTION public.find_contact_members (
  p_emails text[]
)
  RETURNS TABLE (
    id           uuid,
    display_name text,
    username     text,
    avatar_url   text
  )
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
declare
  current_user_id uuid := auth.uid();
  match_secret bytea;
begin
  if current_user_id is null then raise exception 'Authentication required'; end if;
  if coalesce(pg_catalog.cardinality(p_emails), 0) > 250 then
    raise exception 'Select no more than 250 email addresses at a time';
  end if;

  select secret.secret into match_secret from private.contact_match_secret secret where secret.singleton;
  return query
  select profile.id, profile.display_name, profile.username, profile.avatar_url
  from private.contact_email_lookup lookup
  join public.profiles profile on profile.id = lookup.user_id
  where lookup.user_id <> current_user_id
    and lookup.discoverable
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
$function$;

REVOKE ALL ON FUNCTION "public"."find_contact_members"(text[]) FROM PUBLIC, "anon", "service_role";

GRANT EXECUTE ON FUNCTION "public"."find_contact_members"(text[]) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."find_contact_members"(text[]) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."find_contact_members"(text[]) TO "postgres";
