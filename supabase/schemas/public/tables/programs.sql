CREATE TABLE "public"."programs" (
  "id"            uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "name"          text                     NOT NULL,
  "description"   text,
  "days_per_week" integer,
  "level"         text,
  "created_at"    timestamp with time zone DEFAULT now(),
  CONSTRAINT "programs_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."programs"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "programs_select_all" ON "public"."programs"
  FOR SELECT
  TO PUBLIC
  USING (true);

REVOKE ALL ON TABLE "public"."programs" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."programs" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."programs" TO "authenticated";

REVOKE ALL ON TABLE "public"."programs" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."programs" TO "postgres";

REVOKE ALL ON TABLE "public"."programs" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."programs" TO "service_role";
