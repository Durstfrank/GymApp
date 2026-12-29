CREATE TABLE "private"."contact_email_lookup" (
  "user_id"      uuid    NOT NULL,
  "email_hmac"   bytea,
  "discoverable" boolean NOT NULL DEFAULT false,
  CONSTRAINT "contact_email_lookup_email_hmac_key" UNIQUE (email_hmac),
  CONSTRAINT "contact_email_lookup_pkey" PRIMARY KEY (user_id),
  CONSTRAINT "contact_email_lookup_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE "private"."contact_email_lookup"
  ENABLE ROW LEVEL SECURITY;
