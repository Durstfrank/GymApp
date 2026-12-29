CREATE TABLE "public"."gym_presence" (
  "user_id"    uuid                     NOT NULL,
  "place_id"   uuid                     NOT NULL,
  "started_at" timestamp with time zone NOT NULL DEFAULT now(),
  "expires_at" timestamp with time zone NOT NULL,
  CONSTRAINT "gym_presence_pkey" PRIMARY KEY (user_id),
  CONSTRAINT "gym_presence_place_id_fkey" FOREIGN KEY (place_id) REFERENCES public.places(id) ON DELETE CASCADE,
  CONSTRAINT "gym_presence_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE "public"."gym_presence"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX gym_presence_place_expiry_idx ON public.gym_presence USING btree (place_id, expires_at);

CREATE POLICY "Members can manage their own gym presence" ON "public"."gym_presence"
  FOR ALL
  TO "authenticated"
  USING ((auth.uid() = user_id))
  WITH CHECK ((auth.uid() = user_id));

REVOKE ALL ON TABLE "public"."gym_presence" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."gym_presence" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."gym_presence" TO "authenticated";

REVOKE ALL ON TABLE "public"."gym_presence" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."gym_presence" TO "postgres";

REVOKE ALL ON TABLE "public"."gym_presence" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."gym_presence" TO "service_role";
