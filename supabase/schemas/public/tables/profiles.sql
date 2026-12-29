CREATE TABLE "public"."profiles" (
  "id"                   uuid                     NOT NULL,
  "username"             text                     NOT NULL,
  "display_name"         text                     NOT NULL,
  "avatar_url"           text,
  "bio"                  text,
  "gym_prefere"          text,
  "gym_bro_id"           uuid,
  "objectif"             text,
  "niveau"               text,
  "montre_connectee"     boolean                  DEFAULT false,
  "strava_connecte"      boolean                  DEFAULT false,
  "spotify_connecte"     boolean                  DEFAULT false,
  "push_token"           text,
  "created_at"           timestamp with time zone DEFAULT now(),
  "spotify_connectee"    boolean                  DEFAULT false,
  "bench_1rm"            numeric                  NOT NULL DEFAULT 0,
  "deadlift_1rm"         numeric                  NOT NULL DEFAULT 0,
  "squat_1rm"            numeric                  NOT NULL DEFAULT 0,
  "gym_presence_visible" boolean                  NOT NULL DEFAULT true,
  CONSTRAINT "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT "profiles_pkey" PRIMARY KEY (id),
  CONSTRAINT "profiles_gym_bro_id_fkey" FOREIGN KEY (gym_bro_id) REFERENCES public.profiles(id) ON DELETE SET NULL,
  CONSTRAINT "profiles_username_key" UNIQUE (username)
);

ALTER TABLE "public"."profiles"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_insert_own" ON "public"."profiles"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((( SELECT auth.uid() AS uid) = id));

CREATE POLICY "profiles_select_all" ON "public"."profiles"
  FOR SELECT
  TO PUBLIC
  USING (true);

CREATE POLICY "profiles_update_own" ON "public"."profiles"
  FOR UPDATE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) = id))
  WITH CHECK ((( SELECT auth.uid() AS uid) = id));

REVOKE ALL ON TABLE "public"."profiles" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."profiles" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."profiles" TO "authenticated";

REVOKE ALL ON TABLE "public"."profiles" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."profiles" TO "postgres";

REVOKE ALL ON TABLE "public"."profiles" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."profiles" TO "service_role";
