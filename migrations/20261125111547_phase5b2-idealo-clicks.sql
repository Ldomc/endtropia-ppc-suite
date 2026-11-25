-- Endtropia Hub — Phase 5B-2: Idealo CPC Click Tracker & Module Seed
-- Note: InsForge executes each migration inside a transaction; do not add BEGIN/COMMIT.

-- 1. CHANNEL CLICKS (CPC Audit Log for Idealo & future CPC comparators)
CREATE TABLE public.channel_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  channel_key text NOT NULL DEFAULT 'idealo',
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  sku text,
  cpc_eur numeric(6,4) NOT NULL DEFAULT 0.3100 CHECK (cpc_eur >= 0),
  ip_hash text,
  user_agent text,
  referer text,
  is_bot boolean NOT NULL DEFAULT false,
  is_duplicate boolean NOT NULL DEFAULT false,
  clicked_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_channel_clicks_store_channel_time
  ON public.channel_clicks (store_id, channel_key, clicked_at DESC);

CREATE INDEX idx_channel_clicks_dedup
  ON public.channel_clicks (store_id, product_id, ip_hash, clicked_at DESC)
  WHERE ip_hash IS NOT NULL;

CREATE TRIGGER trg_channel_clicks_immutable_store
  BEFORE UPDATE ON public.channel_clicks
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

ALTER TABLE public.channel_clicks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.channel_clicks FROM anon, authenticated;
GRANT SELECT ON public.channel_clicks TO authenticated;

CREATE POLICY channel_clicks_select_member ON public.channel_clicks
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

-- 2. SEED IDEALO MODULE CAPABILITY FOR EXISTING STORES
INSERT INTO public.store_modules (store_id, module_key, enabled)
SELECT id, 'marketplace_idealo', false FROM public.stores
ON CONFLICT DO NOTHING;
