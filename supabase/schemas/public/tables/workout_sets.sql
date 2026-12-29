CREATE TABLE "public"."workout_sets" (
  "id"            uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "workout_id"    uuid                     NOT NULL,
  "exercise_id"   uuid,
  "exercise_name" text                     NOT NULL,
  "set_number"    integer                  NOT NULL,
  "weight_kg"     numeric,
  "reps"          integer,
  "created_at"    timestamp with time zone DEFAULT now(),
  CONSTRAINT "workout_sets_exercise_id_fkey" FOREIGN KEY (exercise_id) REFERENCES public.exercises(id) ON DELETE SET NULL,
  CONSTRAINT "workout_sets_pkey" PRIMARY KEY (id),
  CONSTRAINT "workout_sets_workout_id_fkey" FOREIGN KEY (workout_id) REFERENCES public.workouts(id) ON DELETE CASCADE
);

ALTER TABLE "public"."workout_sets"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_workout_sets_workout ON public.workout_sets USING btree (workout_id);

CREATE POLICY "workout_sets_delete_own" ON "public"."workout_sets"
  FOR DELETE
  TO PUBLIC
  USING ((EXISTS ( SELECT 1
   FROM public.workouts w
  WHERE ((w.id = workout_sets.workout_id) AND (w.user_id = auth.uid())))));

CREATE POLICY "workout_sets_insert_own" ON "public"."workout_sets"
  FOR INSERT
  TO PUBLIC
  WITH CHECK ((EXISTS ( SELECT 1
   FROM public.workouts w
  WHERE ((w.id = workout_sets.workout_id) AND (w.user_id = auth.uid())))));

CREATE POLICY "workout_sets_select_all" ON "public"."workout_sets"
  FOR SELECT
  TO PUBLIC
  USING (true);

REVOKE ALL ON TABLE "public"."workout_sets" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."workout_sets" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."workout_sets" TO "authenticated";

REVOKE ALL ON TABLE "public"."workout_sets" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."workout_sets" TO "postgres";

REVOKE ALL ON TABLE "public"."workout_sets" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."workout_sets" TO "service_role";
