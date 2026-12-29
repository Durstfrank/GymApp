CREATE TABLE "public"."posts" (
  "id"                 uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "user_id"            uuid                     NOT NULL,
  "caption"            text,
  "photo_url"          text,
  "selfie_url"         text,
  "music_title"        text,
  "music_artist"       text,
  "music_auto"         boolean                  DEFAULT false,
  "activity_type"      text,
  "strava_activity_id" text,
  "pouls_moyen"        integer,
  "duree_min"          integer,
  "calories"           integer,
  "likes_count"        integer                  DEFAULT 0,
  "comments_count"     integer                  DEFAULT 0,
  "created_at"         timestamp with time zone DEFAULT now(),
  CONSTRAINT "posts_pkey" PRIMARY KEY (id),
  CONSTRAINT "posts_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE "public"."posts"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_posts_created ON public.posts USING btree (created_at DESC);

CREATE INDEX idx_posts_user_date ON public.posts USING btree (user_id, created_at DESC);

CREATE POLICY "posts_delete_own" ON "public"."posts"
  FOR DELETE
  TO PUBLIC
  USING ((auth.uid() = user_id));

CREATE POLICY "posts_insert_own" ON "public"."posts"
  FOR INSERT
  TO PUBLIC
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "posts_select_all" ON "public"."posts"
  FOR SELECT
  TO PUBLIC
  USING (true);

CREATE POLICY "posts_update_own" ON "public"."posts"
  FOR UPDATE
  TO PUBLIC
  USING ((auth.uid() = user_id));

REVOKE ALL ON TABLE "public"."posts" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."posts" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."posts" TO "authenticated";

REVOKE ALL ON TABLE "public"."posts" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."posts" TO "postgres";

REVOKE ALL ON TABLE "public"."posts" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."posts" TO "service_role";
