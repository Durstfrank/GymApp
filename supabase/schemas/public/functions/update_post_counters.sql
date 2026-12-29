CREATE OR REPLACE FUNCTION public.update_post_counters()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SECURITY DEFINER
  AS $function$
begin
  if (TG_OP = 'INSERT') then
    if (TG_TABLE_NAME = 'likes') then
      update public.posts set likes_count = likes_count + 1 where id = NEW.post_id;
    elsif (TG_TABLE_NAME = 'comments') then
      update public.posts set comments_count = comments_count + 1 where id = NEW.post_id;
    end if;
  elsif (TG_OP = 'DELETE') then
    if (TG_TABLE_NAME = 'likes') then
      update public.posts set likes_count = greatest(likes_count - 1, 0) where id = OLD.post_id;
    elsif (TG_TABLE_NAME = 'comments') then
      update public.posts set comments_count = greatest(comments_count - 1, 0) where id = OLD.post_id;
    end if;
  end if;
  return null;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."update_post_counters"() TO PUBLIC;

REVOKE ALL ON FUNCTION "public"."update_post_counters"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."update_post_counters"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."update_post_counters"() FROM "anon", "authenticated", "service_role";
