CREATE OR REPLACE FUNCTION public.consume_axia_invite_on_signup()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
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
$function$;

REVOKE ALL ON FUNCTION "public"."consume_axia_invite_on_signup"() FROM PUBLIC, "anon", "authenticated", "service_role";

REVOKE ALL ON FUNCTION "public"."consume_axia_invite_on_signup"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."consume_axia_invite_on_signup"() TO "postgres";
