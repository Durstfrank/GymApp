CREATE OR REPLACE FUNCTION public.set_my_contact_discoverable (
  p_visible boolean
)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
begin
  perform public.sync_my_contact_email();
  if p_visible and not exists (
    select 1 from private.contact_email_lookup lookup
    where lookup.user_id = auth.uid() and lookup.email_hmac is not null
  ) then
    raise exception 'An email address is required for contact discovery';
  end if;
  update private.contact_email_lookup set discoverable = p_visible where user_id = auth.uid();
end;
$function$;

REVOKE ALL ON FUNCTION "public"."set_my_contact_discoverable"(boolean) FROM PUBLIC, "anon", "service_role";

GRANT EXECUTE ON FUNCTION "public"."set_my_contact_discoverable"(boolean) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."set_my_contact_discoverable"(boolean) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."set_my_contact_discoverable"(boolean) TO "postgres";
