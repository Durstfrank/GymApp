CREATE TABLE "public"."events" (
  "id"                 uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "title"              text                     NOT NULL,
  "location"           text,
  "event_date"         date                     NOT NULL,
  "type"               text                     NOT NULL,
  "tag"                text,
  "color"              text                     DEFAULT '#ff4d2e'::text,
  "participants_count" integer                  DEFAULT 0,
  "description"        text,
  "created_at"         timestamp with time zone DEFAULT now(),
  CONSTRAINT "events_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."events"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "events_select_all" ON "public"."events"
  FOR SELECT
  TO PUBLIC
  USING (true);

REVOKE ALL ON TABLE "public"."events" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."events" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."events" TO "authenticated";

REVOKE ALL ON TABLE "public"."events" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."events" TO "postgres";

REVOKE ALL ON TABLE "public"."events" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."events" TO "service_role";
