CREATE TABLE "public"."places" (
  "id"          uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "name"        text                     NOT NULL,
  "type"        text                     NOT NULL,
  "icon"        text,
  "address"     text,
  "distance_km" numeric,
  "extra"       text,
  "deal"        text,
  "lat"         numeric,
  "lng"         numeric,
  "created_at"  timestamp with time zone DEFAULT now(),
  CONSTRAINT "places_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."places"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "places_select_all" ON "public"."places"
  FOR SELECT
  TO PUBLIC
  USING (true);

REVOKE ALL ON TABLE "public"."places" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."places" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."places" TO "authenticated";

REVOKE ALL ON TABLE "public"."places" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."places" TO "postgres";

REVOKE ALL ON TABLE "public"."places" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."places" TO "service_role";
