CREATE OR REPLACE FUNCTION public.aggregate_comment_notif()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SECURITY DEFINER
  AS $function$
declare post_owner uuid; actor_name text;
begin
  select user_id into post_owner from public.posts where id = NEW.post_id;
  if post_owner is null or post_owner = NEW.user_id then return NEW; end if;
  select display_name into actor_name from public.profiles where id = NEW.user_id;
  insert into public.notification_groups (user_id, type, post_id, actors_count, last_actor_name, read)
  values (post_owner, 'comments_post', NEW.post_id, 1, actor_name, false)
  on conflict (user_id, type, post_id) where post_id is not null
  do update set actors_count = notification_groups.actors_count + 1, last_actor_name = actor_name, updated_at = now(), read = false;
  return NEW;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."aggregate_comment_notif"() TO PUBLIC;

REVOKE ALL ON FUNCTION "public"."aggregate_comment_notif"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."aggregate_comment_notif"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."aggregate_comment_notif"() FROM "anon", "authenticated", "service_role";
