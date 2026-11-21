-- Endtropia Hub — Phase 5A: Mirakl Engine & PcComponentes Pilot
-- Note: InsForge executes each migration inside a transaction; do not add BEGIN/COMMIT.

-- 1. STORE MARKETPLACE CONFIGS (Public Commercial Configuration per Tenant)
CREATE TABLE public.store_marketplace_configs (
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  channel_key text NOT NULL,
  enabled boolean NOT NULL DEFAULT false,
  environment text NOT NULL DEFAULT 'test' CHECK (environment IN ('test', 'prod')),
  shop_id text,
  condition_attribute text NOT NULL DEFAULT 'pa_estado',
  condition_mappings jsonb NOT NULL DEFAULT '{}'::jsonb,
  ean_priority text[] NOT NULL DEFAULT ARRAY['ean_pccomponentes', 'ean', 'global_unique_id'],
  require_valid_ean boolean NOT NULL DEFAULT true,
  price_markup_pct numeric(5,2) NOT NULL DEFAULT 10.00,
  price_strategy text NOT NULL DEFAULT 'prefer_sale' CHECK (price_strategy IN ('prefer_sale', 'regular_only', 'dual_strike')),
  round_strategy text NOT NULL DEFAULT 'exact' CHECK (round_strategy IN ('exact', '95', '99')),
  min_stock_threshold integer NOT NULL DEFAULT 1 CHECK (min_stock_threshold >= 0),
  leadtime_to_ship integer NOT NULL DEFAULT 1 CHECK (leadtime_to_ship >= 1),
  last_sync_at timestamptz,
  last_sync_status text NOT NULL DEFAULT 'idle' CHECK (last_sync_status IN ('idle', 'running', 'success', 'failed')),
  last_sync_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  extra_settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT store_marketplace_configs_pk PRIMARY KEY (store_id, channel_key)
);

CREATE TRIGGER trg_store_marketplace_configs_immutable_store
  BEFORE UPDATE ON public.store_marketplace_configs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

CREATE TRIGGER trg_store_marketplace_configs_updated_at
  BEFORE UPDATE ON public.store_marketplace_configs
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

ALTER TABLE public.store_marketplace_configs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_marketplace_configs FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.store_marketplace_configs TO authenticated;

CREATE POLICY store_marketplace_configs_select_member ON public.store_marketplace_configs
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

CREATE POLICY store_marketplace_configs_insert_owner_admin ON public.store_marketplace_configs
  FOR INSERT TO authenticated
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));

CREATE POLICY store_marketplace_configs_update_owner_admin ON public.store_marketplace_configs
  FOR UPDATE TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));

-- 2. STORE MARKETPLACE CREDENTIALS (Strictly Decoupled Secrets)
CREATE TABLE public.store_marketplace_credentials (
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  channel_key text NOT NULL,
  api_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT store_marketplace_credentials_pk PRIMARY KEY (store_id, channel_key)
);

CREATE TRIGGER trg_store_marketplace_credentials_immutable_store
  BEFORE UPDATE ON public.store_marketplace_credentials
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

CREATE TRIGGER trg_store_marketplace_credentials_updated_at
  BEFORE UPDATE ON public.store_marketplace_credentials
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

ALTER TABLE public.store_marketplace_credentials ENABLE ROW LEVEL SECURITY;
-- Revoke all access from standard clients; strictly accessed via server-side createAdminClient
REVOKE ALL ON public.store_marketplace_credentials FROM anon, authenticated;

-- 3. SEED MODULE CAPABILITY FOR STORES
INSERT INTO public.store_modules (store_id, module_key, enabled)
SELECT id, 'channel_pccomponentes', false FROM public.stores
ON CONFLICT DO NOTHING;
