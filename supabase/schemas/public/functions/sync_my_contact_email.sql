CREATE OR REPLACE FUNCTION public.sync_my_contact_email()
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
declare
  current_user_id uuid := auth.uid();
  account_email text;
  match_secret bytea;
begin
  if current_user_id is null then raise exception 'Authentication required'; end if;

  select account.email into account_email from auth.users account where account.id = current_user_id;
  select secret.secret into match_secret from private.contact_match_secret secret where secret.singleton;

  insert into private.contact_email_lookup (user_id, email_hmac)
  values (
    current_user_id,
    case when account_email is null then null
      else extensions.hmac(
        pg_catalog.convert_to(pg_catalog.lower(pg_catalog.btrim(account_email)), 'UTF8'),
        match_secret,
        'sha256'
      )
    end
  )
  on conflict (user_id) do update set email_hmac = excluded.email_hmac;
end;
$function$;

REVOKE ALL ON FUNCTION "public"."sync_my_contact_email"() FROM PUBLIC, "anon", "service_role";

GRANT EXECUTE ON FUNCTION "public"."sync_my_contact_email"() TO "authenticated";

REVOKE ALL ON FUNCTION "public"."sync_my_contact_email"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."sync_my_contact_email"() TO "postgres";
