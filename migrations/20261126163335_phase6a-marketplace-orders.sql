-- Endtropia Hub — Phase 6A: Unified Marketplace Orders, Atomic Stock Reservations & Per-Store Telegram/KMS Credentials
-- Note: InsForge executes each migration inside a transaction; do not add BEGIN/COMMIT.

-- 1. MARKETPLACE ORDERS (Unified deduplication & state machine across Mirakl, KuantoKusta & future channels)
CREATE TABLE public.marketplace_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  channel_key text NOT NULL,
  external_order_id text NOT NULL,
  external_state text NOT NULL,
  sync_status text NOT NULL DEFAULT 'pending_acceptance'
    CHECK (sync_status IN (
      'pending_acceptance',
      'accepted',
      'woo_synced',
      'insufficient_stock',
      'manual_resolved',
      'failed'
    )),
  woo_order_id integer,
  total_price numeric(12,2) NOT NULL DEFAULT 0.00,
  currency text NOT NULL DEFAULT 'EUR',
  customer_name text,
  product_title text,
  lines_summary jsonb NOT NULL DEFAULT '[]'::jsonb,
  external_created_at timestamptz,
  accepted_at timestamptz,
  woo_synced_at timestamptz,
  alert_sent_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT marketplace_orders_unique UNIQUE (store_id, channel_key, external_order_id)
);

CREATE INDEX idx_marketplace_orders_store_recent
  ON public.marketplace_orders (store_id, updated_at DESC);
CREATE INDEX idx_marketplace_orders_store_status
  ON public.marketplace_orders (store_id, sync_status);

CREATE TRIGGER trg_marketplace_orders_immutable_store
  BEFORE UPDATE ON public.marketplace_orders
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

CREATE TRIGGER trg_marketplace_orders_updated_at
  BEFORE UPDATE ON public.marketplace_orders
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

ALTER TABLE public.marketplace_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.marketplace_orders FROM anon, authenticated;
GRANT SELECT ON public.marketplace_orders TO authenticated;
GRANT UPDATE (sync_status, last_error, updated_at) ON public.marketplace_orders TO authenticated;

CREATE POLICY marketplace_orders_select_member ON public.marketplace_orders
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

CREATE POLICY marketplace_orders_update_admin ON public.marketplace_orders
  FOR UPDATE TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));

-- 2. ADDITIONAL SERVER-ONLY CREDENTIALS ON ISOLATED TABLES (REVOKE ALL already active)
ALTER TABLE public.store_marketplace_credentials
  ADD COLUMN IF NOT EXISTS secondary_api_key text;

ALTER TABLE public.store_integrations
  ADD COLUMN IF NOT EXISTS telegram_bot_token text;

-- 3. STOCK RESERVATIONS INDEXES FOR CONCURRENCY & STORE QUERIES
CREATE UNIQUE INDEX IF NOT EXISTS idx_stock_reservations_order_product_active
  ON public.stock_reservations (store_id, channel_key, order_reference, product_id)
  WHERE status = 'reserved' AND order_reference IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_stock_reservations_store_active
  ON public.stock_reservations (store_id, status, expires_at)
  WHERE status = 'reserved';

-- 4. ATOMIC STOCK RESERVATION RPC (Server-only; prevents intra-batch and cross-channel overselling)
CREATE OR REPLACE FUNCTION public.reserve_stock_for_marketplace_order(
  p_store_id uuid,
  p_channel_key text,
  p_order_reference text,
  p_items jsonb,
  p_ttl_minutes integer DEFAULT 120
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_expires_at timestamptz;
  v_shortages jsonb := '[]'::jsonb;
  v_rec record;
  v_stock integer;
  v_sku text;
  v_title text;
  v_reserved integer;
  v_available integer;
  v_inserted integer := 0;
  v_existing integer := 0;
BEGIN
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'empty_items', 'shortages', '[]'::jsonb);
  END IF;

  -- Expire stale reservations for this store first
  UPDATE public.stock_reservations
  SET status = 'released'
  WHERE store_id = p_store_id
    AND status = 'reserved'
    AND expires_at <= now();

  -- Idempotency: if this exact marketplace order already holds active reservations, reuse them
  SELECT COUNT(1) INTO v_existing
  FROM public.stock_reservations
  WHERE store_id = p_store_id
    AND channel_key = p_channel_key
    AND order_reference = p_order_reference
    AND status = 'reserved'
    AND expires_at > now();

  IF v_existing > 0 THEN
    RETURN jsonb_build_object('ok', true, 'already_reserved', true, 'reserved_count', v_existing);
  END IF;

  v_expires_at := now() + make_interval(mins => GREATEST(5, LEAST(COALESCE(p_ttl_minutes, 120), 1440)));

  -- Lock candidate product rows in deterministic id order to prevent deadlocks
  PERFORM 1
  FROM public.products p
  WHERE p.store_id = p_store_id
    AND p.id IN (
      SELECT DISTINCT (item->>'product_id')::uuid
      FROM jsonb_array_elements(p_items) AS item
      WHERE item->>'product_id' IS NOT NULL
    )
  ORDER BY p.id ASC
  FOR UPDATE;

  -- Evaluate aggregated demand per product_id
  FOR v_rec IN
    SELECT
      (item->>'product_id')::uuid AS product_id,
      SUM(GREATEST(1, (item->>'quantity')::integer))::integer AS req_qty
    FROM jsonb_array_elements(p_items) AS item
    GROUP BY (item->>'product_id')::uuid
    ORDER BY (item->>'product_id')::uuid ASC
  LOOP
    SELECT p.stock_quantity, p.sku, p.title
    INTO v_stock, v_sku, v_title
    FROM public.products p
    WHERE p.store_id = p_store_id
      AND p.id = v_rec.product_id;

    IF NOT FOUND THEN
      v_shortages := v_shortages || jsonb_build_object(
        'product_id', v_rec.product_id,
        'requested', v_rec.req_qty,
        'available', 0,
        'reason', 'product_not_found'
      );
      CONTINUE;
    END IF;

    SELECT COALESCE(SUM(sr.quantity), 0)::integer INTO v_reserved
    FROM public.stock_reservations sr
    WHERE sr.store_id = p_store_id
      AND sr.product_id = v_rec.product_id
      AND sr.status = 'reserved'
      AND sr.expires_at > now();

    v_available := GREATEST(0, COALESCE(v_stock, 0) - v_reserved);

    IF v_available < v_rec.req_qty THEN
      v_shortages := v_shortages || jsonb_build_object(
        'product_id', v_rec.product_id,
        'sku', COALESCE(v_sku, ''),
        'title', COALESCE(v_title, ''),
        'requested', v_rec.req_qty,
        'available', v_available,
        'reason', 'insufficient_stock'
      );
    END IF;
  END LOOP;

  IF jsonb_array_length(v_shortages) > 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'insufficient_stock', 'shortages', v_shortages);
  END IF;

  -- All lines verified: insert atomic reservations
  FOR v_rec IN
    SELECT
      (item->>'product_id')::uuid AS product_id,
      SUM(GREATEST(1, (item->>'quantity')::integer))::integer AS req_qty
    FROM jsonb_array_elements(p_items) AS item
    GROUP BY (item->>'product_id')::uuid
    ORDER BY (item->>'product_id')::uuid ASC
  LOOP
    INSERT INTO public.stock_reservations (
      store_id, product_id, channel_key, quantity, order_reference, status, expires_at
    ) VALUES (
      p_store_id, v_rec.product_id, p_channel_key, v_rec.req_qty, p_order_reference, 'reserved', v_expires_at
    );
    v_inserted := v_inserted + 1;
  END LOOP;

  RETURN jsonb_build_object(
    'ok', true,
    'already_reserved', false,
    'reserved_count', v_inserted,
    'expires_at', v_expires_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_stock_for_marketplace_order(uuid, text, text, jsonb, integer) FROM PUBLIC, anon, authenticated;

-- 5. SEED order_auto_accept MODULE (disabled by default; toggled in /admin)
INSERT INTO public.store_modules (store_id, module_key, enabled)
SELECT id, 'order_auto_accept', false FROM public.stores
ON CONFLICT DO NOTHING;
