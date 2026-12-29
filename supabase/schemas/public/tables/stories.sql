CREATE TABLE "public"."stories" (
  "id"         uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "user_id"    uuid                     NOT NULL,
  "media_url"  text                     NOT NULL,
  "expires_at" timestamp with time zone DEFAULT (now() + '24:00:00'::interval),
  "created_at" timestamp with time zone DEFAULT now(),
  "selfie_url" text,
  "media_type" text                     NOT NULL DEFAULT 'image'::text,
  CONSTRAINT "stories_pkey" PRIMARY KEY (id),
  CONSTRAINT "stories_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE "public"."stories"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_stories_expires ON public.stories USING btree (expires_at);

CREATE POLICY "stories_delete_own" ON "public"."stories"
  FOR DELETE
  TO PUBLIC
  USING ((auth.uid() = user_id));

CREATE POLICY "stories_insert_own" ON "public"."stories"
  FOR INSERT
  TO PUBLIC
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "stories_select_all" ON "public"."stories"
  FOR SELECT
  TO PUBLIC
  USING (true);

REVOKE ALL ON TABLE "public"."stories" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."stories" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."stories" TO "authenticated";

REVOKE ALL ON TABLE "public"."stories" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."stories" TO "postgres";

REVOKE ALL ON TABLE "public"."stories" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."stories" TO "service_role";
