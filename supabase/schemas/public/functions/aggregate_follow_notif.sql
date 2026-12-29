CREATE OR REPLACE FUNCTION public.aggregate_follow_notif()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SECURITY DEFINER
  AS $function$
declare actor_name text;
begin
  select display_name into actor_name from public.profiles where id = NEW.follower_id;
  insert into public.notification_groups (user_id, type, post_id, actors_count, last_actor_name, read)
  values (NEW.following_id, 'followers', null, 1, actor_name, false)
  on conflict (user_id, type) where post_id is null
  do update set actors_count = notification_groups.actors_count + 1, last_actor_name = actor_name, updated_at = now(), read = false;
  return NEW;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."aggregate_follow_notif"() TO PUBLIC;

REVOKE ALL ON FUNCTION "public"."aggregate_follow_notif"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."aggregate_follow_notif"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."aggregate_follow_notif"() FROM "anon", "authenticated", "service_role";
