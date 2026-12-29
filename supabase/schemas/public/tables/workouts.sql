CREATE TABLE "public"."workouts" (
  "id"           uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "user_id"      uuid                     NOT NULL,
  "program_id"   uuid,
  "title"        text                     NOT NULL,
  "duration_min" integer,
  "pouls_moyen"  integer,
  "calories"     integer,
  "notes"        text,
  "created_at"   timestamp with time zone DEFAULT now(),
  CONSTRAINT "workouts_pkey" PRIMARY KEY (id),
  CONSTRAINT "workouts_program_id_fkey" FOREIGN KEY (program_id) REFERENCES public.programs(id) ON DELETE SET NULL,
  CONSTRAINT "workouts_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE "public"."workouts"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_workouts_user_date ON public.workouts USING btree (user_id, created_at DESC);

CREATE POLICY "workouts_delete_own" ON "public"."workouts"
  FOR DELETE
  TO PUBLIC
  USING ((auth.uid() = user_id));

CREATE POLICY "workouts_insert_own" ON "public"."workouts"
  FOR INSERT
  TO PUBLIC
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "workouts_select_all" ON "public"."workouts"
  FOR SELECT
  TO PUBLIC
  USING (true);

CREATE POLICY "workouts_update_own" ON "public"."workouts"
  FOR UPDATE
  TO PUBLIC
  USING ((auth.uid() = user_id));

REVOKE ALL ON TABLE "public"."workouts" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."workouts" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."workouts" TO "authenticated";

REVOKE ALL ON TABLE "public"."workouts" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."workouts" TO "postgres";

REVOKE ALL ON TABLE "public"."workouts" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."workouts" TO "service_role";
