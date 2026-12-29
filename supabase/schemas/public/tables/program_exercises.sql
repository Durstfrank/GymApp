CREATE TABLE "public"."program_exercises" (
  "id"          uuid    NOT NULL DEFAULT gen_random_uuid(),
  "program_id"  uuid,
  "exercise_id" uuid,
  "day_label"   text,
  "sets"        integer DEFAULT 3,
  "reps"        text    DEFAULT '8-12'::text,
  "ordre"       integer DEFAULT 0,
  CONSTRAINT "program_exercises_exercise_id_fkey" FOREIGN KEY (exercise_id) REFERENCES public.exercises(id) ON DELETE CASCADE,
  CONSTRAINT "program_exercises_pkey" PRIMARY KEY (id),
  CONSTRAINT "program_exercises_program_id_fkey" FOREIGN KEY (program_id) REFERENCES public.programs(id) ON DELETE CASCADE
);

ALTER TABLE "public"."program_exercises"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "program_exercises_select_all" ON "public"."program_exercises"
  FOR SELECT
  TO PUBLIC
  USING (true);

REVOKE ALL ON TABLE "public"."program_exercises" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."program_exercises" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."program_exercises" TO "authenticated";

REVOKE ALL ON TABLE "public"."program_exercises" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."program_exercises" TO "postgres";

REVOKE ALL ON TABLE "public"."program_exercises" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."program_exercises" TO "service_role";
