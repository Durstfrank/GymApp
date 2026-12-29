CREATE OR REPLACE FUNCTION public.get_my_contact_discoverable()
  RETURNS boolean
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
declare is_discoverable boolean;
begin
  perform public.sync_my_contact_email();
  select lookup.discoverable into is_discoverable
  from private.contact_email_lookup lookup where lookup.user_id = auth.uid();
  return coalesce(is_discoverable, false);
end;
$function$;

REVOKE ALL ON FUNCTION "public"."get_my_contact_discoverable"() FROM PUBLIC, "anon", "service_role";

GRANT EXECUTE ON FUNCTION "public"."get_my_contact_discoverable"() TO "authenticated";

REVOKE ALL ON FUNCTION "public"."get_my_contact_discoverable"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."get_my_contact_discoverable"() TO "postgres";
