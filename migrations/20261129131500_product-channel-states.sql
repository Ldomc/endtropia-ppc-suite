-- Bloque 2: Tabla product_channel_states (estado/error aislado por product_id + channel_key)

CREATE TABLE IF NOT EXISTS public.product_channel_states (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  channel_key text NOT NULL,
  sync_status text NOT NULL DEFAULT 'synced' CHECK (sync_status IN ('synced', 'omitted', 'error')),
  published_price numeric(12,2),
  published_stock integer,
  last_sync_error text,
  last_synced_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT product_channel_states_unique UNIQUE (store_id, product_id, channel_key)
);

CREATE INDEX IF NOT EXISTS idx_product_channel_states_channel
  ON public.product_channel_states (store_id, channel_key, sync_status);

CREATE INDEX IF NOT EXISTS idx_product_channel_states_product
  ON public.product_channel_states (store_id, product_id);

CREATE TRIGGER trg_product_channel_states_immutable_store
  BEFORE UPDATE ON public.product_channel_states
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

CREATE TRIGGER trg_product_channel_states_updated_at
  BEFORE UPDATE ON public.product_channel_states
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

ALTER TABLE public.product_channel_states ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.product_channel_states FROM anon, authenticated;
GRANT SELECT ON public.product_channel_states TO authenticated;

CREATE POLICY product_channel_states_select_member ON public.product_channel_states
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));
