CREATE OR REPLACE FUNCTION public.get_personalized_feed (
  limit_count integer DEFAULT 30
)
  RETURNS TABLE (
    id             uuid,
    user_id        uuid,
    caption        text,
    photo_url      text,
    selfie_url     text,
    music_title    text,
    music_artist   text,
    likes_count    integer,
    comments_count integer,
    created_at     timestamp with time zone,
    display_name   text,
    username       text,
    avatar_url     text
  )
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  AS $function$
  with active_follows as (
    select f.following_id, count(p.id) as post_count
    from public.follows f
    left join (
      select user_id, id from public.posts
      where created_at > now() - interval '30 days'
      limit 100000
    ) p on p.user_id = f.following_id
    where f.follower_id = auth.uid()
    group by f.following_id
    order by post_count desc
    limit 200
  ),
  friend_posts as (
    select p.id, p.user_id, p.caption, p.photo_url, p.selfie_url,
      p.music_title, p.music_artist, p.likes_count, p.comments_count, p.created_at,
      pr.display_name, pr.username, pr.avatar_url
    from public.posts p
    join active_follows af on af.following_id = p.user_id
    join public.profiles pr on pr.id = p.user_id
    order by p.created_at desc
    limit greatest(1, (limit_count * 7 / 10))
  ),
  suggested_posts as (
    select distinct on (p.id)
      p.id, p.user_id, p.caption, p.photo_url, p.selfie_url,
      p.music_title, p.music_artist, p.likes_count, p.comments_count, p.created_at,
      pr.display_name, pr.username, pr.avatar_url
    from public.posts p
    join public.profiles pr on pr.id = p.user_id
    where p.user_id not in (select following_id from public.follows where follower_id = auth.uid())
      and p.user_id <> auth.uid()
      and p.created_at > now() - interval '14 days'
    order by p.id, p.likes_count desc, p.created_at desc
    limit greatest(1, (limit_count * 3 / 10))
  )
  select * from friend_posts
  union all
  select * from suggested_posts
  order by created_at desc
  limit limit_count;
$function$;

GRANT EXECUTE ON FUNCTION "public"."get_personalized_feed"(integer) TO PUBLIC;

REVOKE ALL ON FUNCTION "public"."get_personalized_feed"(integer) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."get_personalized_feed"(integer) TO "postgres";

REVOKE ALL ON FUNCTION "public"."get_personalized_feed"(integer) FROM "anon", "authenticated", "service_role";
