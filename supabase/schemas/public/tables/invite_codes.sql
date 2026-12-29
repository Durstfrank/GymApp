CREATE TABLE "public"."invite_codes" (
  "code"       text                     NOT NULL,
  "used_by"    uuid,
  "used_at"    timestamp with time zone,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "invite_codes_pkey" PRIMARY KEY (code),
  CONSTRAINT "invite_codes_used_by_fkey" FOREIGN KEY (used_by) REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT "invite_codes_used_by_key" UNIQUE (used_by)
);

ALTER TABLE "public"."invite_codes"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."invite_codes" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."invite_codes" TO "postgres";

REVOKE ALL ON TABLE "public"."invite_codes" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."invite_codes" TO "service_role";

REVOKE ALL ON TABLE "public"."invite_codes" FROM "anon", "authenticated";
