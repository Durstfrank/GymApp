CREATE TABLE "private"."contact_match_secret" (
  "singleton" boolean NOT NULL DEFAULT true,
  "secret"    bytea   NOT NULL,
  CONSTRAINT "contact_match_secret_pkey" PRIMARY KEY (singleton),
  CONSTRAINT "contact_match_secret_singleton_check" CHECK (singleton)
);
