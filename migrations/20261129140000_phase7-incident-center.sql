-- Fase 7: Centro Unificado de Incidencias y Mensajería
-- Tablas multi-tenant public.marketplace_threads y public.marketplace_messages con RLS estricto.

CREATE TABLE public.marketplace_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  channel_key text NOT NULL,
  external_thread_id text NOT NULL,
  entity_type text NOT NULL DEFAULT 'MMP_ORDER',
  external_order_id text,
  order_line_id text,
  subject text NOT NULL DEFAULT 'Sin asunto',
  customer_name text,
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'awaiting_shop', 'awaiting_customer', 'resolved', 'closed')),
  is_incident boolean NOT NULL DEFAULT false,
  reply_needed_since timestamptz,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  last_message_preview text,
  unread_count integer NOT NULL DEFAULT 0 CHECK (unread_count >= 0),
  participants jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT marketplace_threads_unique UNIQUE (store_id, channel_key, external_thread_id)
);

CREATE INDEX idx_marketplace_threads_store_status_last
  ON public.marketplace_threads (store_id, status, last_message_at DESC);

CREATE INDEX idx_marketplace_threads_store_order
  ON public.marketplace_threads (store_id, external_order_id)
  WHERE external_order_id IS NOT NULL;

CREATE TRIGGER trg_marketplace_threads_immutable_store
  BEFORE UPDATE ON public.marketplace_threads
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_store_id_change();

CREATE TABLE public.marketplace_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  thread_id uuid NOT NULL REFERENCES public.marketplace_threads(id) ON DELETE CASCADE,
  external_message_id text NOT NULL,
  sender_type text NOT NULL
    CHECK (sender_type IN ('CUSTOMER', 'SHOP', 'OPERATOR', 'SYSTEM')),
  sender_name text,
  body text NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT marketplace_messages_unique UNIQUE (thread_id, external_message_id)
);

CREATE INDEX idx_marketplace_messages_thread_sent
  ON public.marketplace_messages (thread_id, sent_at ASC);

CREATE TRIGGER trg_marketplace_messages_immutable_store
  BEFORE UPDATE ON public.marketplace_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_store_id_change();

ALTER TABLE public.marketplace_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.marketplace_threads FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.marketplace_messages FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE ON public.marketplace_threads TO authenticated;
GRANT SELECT, INSERT ON public.marketplace_messages TO authenticated;

CREATE POLICY "marketplace_threads_select"
  ON public.marketplace_threads
  FOR SELECT
  TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

CREATE POLICY "marketplace_threads_insert"
  ON public.marketplace_threads
  FOR INSERT
  TO authenticated
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));

CREATE POLICY "marketplace_threads_update"
  ON public.marketplace_threads
  FOR UPDATE
  TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));

CREATE POLICY "marketplace_messages_select"
  ON public.marketplace_messages
  FOR SELECT
  TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

CREATE POLICY "marketplace_messages_insert"
  ON public.marketplace_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));
