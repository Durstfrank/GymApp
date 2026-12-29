CREATE MATERIALIZED VIEW "public"."leaderboard_cache"
  AS  SELECT w.user_id,
    p.display_name,
    p.username,
    date_trunc('week'::text, w.created_at) AS week,
    sum((ws.weight_kg * (ws.reps)::numeric)) AS total_volume
   FROM ((public.workouts w
     JOIN public.workout_sets ws ON ((ws.workout_id = w.id)))
     JOIN public.profiles p ON ((p.id = w.user_id)))
  WHERE (w.created_at > (now() - '30 days'::interval))
  GROUP BY w.user_id, p.display_name, p.username, (date_trunc('week'::text, w.created_at));

CREATE UNIQUE INDEX leaderboard_cache_unique ON public.leaderboard_cache USING btree (user_id, week);

CREATE INDEX leaderboard_cache_week_vol ON public.leaderboard_cache USING btree (week, total_volume DESC);

REVOKE ALL ON TABLE "public"."leaderboard_cache" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."leaderboard_cache" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."leaderboard_cache" TO "authenticated";

REVOKE ALL ON TABLE "public"."leaderboard_cache" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."leaderboard_cache" TO "postgres";

REVOKE ALL ON TABLE "public"."leaderboard_cache" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."leaderboard_cache" TO "service_role";
