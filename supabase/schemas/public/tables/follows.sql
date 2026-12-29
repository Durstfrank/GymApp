CREATE TABLE "public"."follows" (
  "follower_id"  uuid                     NOT NULL,
  "following_id" uuid                     NOT NULL,
  "created_at"   timestamp with time zone DEFAULT now(),
  CONSTRAINT "follows_check" CHECK ((follower_id <> following_id)),
  CONSTRAINT "follows_pkey" PRIMARY KEY (follower_id, following_id),
  CONSTRAINT "follows_follower_id_fkey" FOREIGN KEY (follower_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
  CONSTRAINT "follows_following_id_fkey" FOREIGN KEY (following_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE "public"."follows"
  ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER aggregate_follow_trigger
  AFTER INSERT ON public.follows
  FOR EACH ROW
  EXECUTE FUNCTION public.aggregate_follow_notif();

CREATE POLICY "follows_delete_own" ON "public"."follows"
  FOR DELETE
  TO PUBLIC
  USING ((auth.uid() = follower_id));

CREATE POLICY "follows_insert_own" ON "public"."follows"
  FOR INSERT
  TO PUBLIC
  WITH CHECK ((auth.uid() = follower_id));

CREATE POLICY "follows_select_all" ON "public"."follows"
  FOR SELECT
  TO PUBLIC
  USING (true);

REVOKE ALL ON TABLE "public"."follows" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."follows" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."follows" TO "authenticated";

REVOKE ALL ON TABLE "public"."follows" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."follows" TO "postgres";

REVOKE ALL ON TABLE "public"."follows" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."follows" TO "service_role";
