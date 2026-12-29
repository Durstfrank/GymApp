CREATE TABLE "public"."notification_groups" (
  "id"              uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "user_id"         uuid                     NOT NULL,
  "type"            text                     NOT NULL,
  "post_id"         uuid,
  "actor_id"        uuid,
  "actors_count"    integer                  DEFAULT 1,
  "last_actor_name" text,
  "read"            boolean                  DEFAULT false,
  "updated_at"      timestamp with time zone DEFAULT now(),
  "created_at"      timestamp with time zone DEFAULT now(),
  CONSTRAINT "notification_groups_pkey" PRIMARY KEY (id),
  CONSTRAINT "notification_groups_post_id_fkey" FOREIGN KEY (post_id) REFERENCES public.posts(id) ON DELETE CASCADE,
  CONSTRAINT "notification_groups_actor_id_fkey" FOREIGN KEY (actor_id) REFERENCES public.profiles(id) ON DELETE SET NULL,
  CONSTRAINT "notification_groups_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE "public"."notification_groups"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_notification_groups_user_unread ON public.notification_groups USING btree (user_id, read)
  WHERE (read = false);

CREATE UNIQUE INDEX notification_groups_unique_nopost ON public.notification_groups USING btree (user_id, TYPE)
  WHERE (post_id IS NULL);

CREATE UNIQUE INDEX notification_groups_unique_post ON public.notification_groups USING btree (user_id, TYPE, post_id)
  WHERE (post_id IS NOT NULL);

CREATE POLICY "ng_select_own" ON "public"."notification_groups"
  FOR SELECT
  TO PUBLIC
  USING ((auth.uid() = user_id));

CREATE POLICY "ng_update_own" ON "public"."notification_groups"
  FOR UPDATE
  TO PUBLIC
  USING ((auth.uid() = user_id));

REVOKE ALL ON TABLE "public"."notification_groups" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."notification_groups" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."notification_groups" TO "authenticated";

REVOKE ALL ON TABLE "public"."notification_groups" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."notification_groups" TO "postgres";

REVOKE ALL ON TABLE "public"."notification_groups" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."notification_groups" TO "service_role";
