CREATE TABLE "public"."messages" (
  "id"           uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "sender_id"    uuid                     NOT NULL,
  "recipient_id" uuid                     NOT NULL,
  "body"         text                     NOT NULL DEFAULT ''::text,
  "image_url"    text,
  "selfie_url"   text,
  "created_at"   timestamp with time zone NOT NULL DEFAULT now(),
  "read_at"      timestamp with time zone,
  CONSTRAINT "axia_messages_have_content" CHECK (((length(btrim(body)) > 0) OR (image_url IS NOT NULL) OR (selfie_url IS NOT NULL))),
  CONSTRAINT "axia_messages_not_self" CHECK ((sender_id <> recipient_id)),
  CONSTRAINT "messages_pkey" PRIMARY KEY (id),
  CONSTRAINT "messages_recipient_id_fkey" FOREIGN KEY (recipient_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
  CONSTRAINT "messages_sender_id_fkey" FOREIGN KEY (sender_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE "public"."messages"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX axia_messages_recipient_created_idx ON public.messages USING btree (recipient_id, created_at DESC);

CREATE INDEX axia_messages_sender_created_idx ON public.messages USING btree (sender_id, created_at DESC);

CREATE POLICY "Axia members can read their messages" ON "public"."messages"
  FOR SELECT
  TO "authenticated"
  USING (((auth.uid() = sender_id) OR (auth.uid() = recipient_id)));

CREATE POLICY "Axia members can send messages as themselves" ON "public"."messages"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((auth.uid() = sender_id) AND (sender_id <> recipient_id)));

CREATE POLICY "Axia recipients can mark messages read" ON "public"."messages"
  FOR UPDATE
  TO "authenticated"
  USING ((auth.uid() = recipient_id))
  WITH CHECK ((auth.uid() = recipient_id));

REVOKE ALL ON TABLE "public"."messages" FROM "anon";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."messages" TO "anon";

REVOKE ALL ("read_at") ON TABLE "public"."messages" FROM "authenticated";

GRANT UPDATE ("read_at") ON TABLE "public"."messages" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."messages" TO "authenticated";

REVOKE ALL ON TABLE "public"."messages" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."messages" TO "postgres";

REVOKE ALL ON TABLE "public"."messages" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."messages" TO "service_role";
