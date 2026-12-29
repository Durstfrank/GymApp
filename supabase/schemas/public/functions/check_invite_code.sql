CREATE OR REPLACE FUNCTION public.check_invite_code (
  p_code text
)
  RETURNS boolean
  LANGUAGE sql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select exists (
    select 1
    from public.invite_codes invite
    where invite.code = pg_catalog.upper(pg_catalog.btrim(p_code))
      and invite.used_by is null
  );
$function$;

REVOKE ALL ON FUNCTION "public"."check_invite_code"(text) FROM PUBLIC, "service_role";

GRANT EXECUTE ON FUNCTION "public"."check_invite_code"(text) TO "anon", "authenticated";

REVOKE ALL ON FUNCTION "public"."check_invite_code"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."check_invite_code"(text) TO "postgres";
