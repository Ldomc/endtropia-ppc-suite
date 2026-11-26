-- Endtropia Hub — Phase 6A Hardening: Lock-Before-Idempotency Reserve RPC & Atomic Commit-With-Stock-Sync RPC
-- Note: InsForge executes each migration inside a transaction; do not add BEGIN/COMMIT.

-- 1. HARDEN reserve_stock_for_marketplace_order:
-- Acquires deterministic FOR UPDATE locks on candidate products BEFORE checking v_existing,
-- eliminating 23505 duplicate-key races between concurrent cron/manual runs for the same order.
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

  -- Lock candidate product rows in deterministic id order FIRST to serialize concurrent runs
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

  -- Expire stale reservations for this store under product locks
  UPDATE public.stock_reservations
  SET status = 'released'
  WHERE store_id = p_store_id
    AND status = 'reserved'
    AND expires_at <= now();

  -- Idempotency check AFTER acquiring FOR UPDATE lock: reuse active reservations cleanly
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
    )
    ON CONFLICT DO NOTHING;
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

-- 2. ATOMIC COMMIT + SYNCHRONOUS STOCK UPDATE RPC
-- Eliminates the oversell window between marking a reservation 'committed' and WooCommerce's async stock webhook arriving.
CREATE OR REPLACE FUNCTION public.commit_marketplace_order_reservations(
  p_store_id uuid,
  p_channel_key text,
  p_order_reference text,
  p_updated_stocks jsonb DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_committed_count integer := 0;
  v_synced_products integer := 0;
  v_updated_product_ids uuid[] := ARRAY[]::uuid[];
  v_rec record;
  v_pid uuid;
  v_new_qty integer;
BEGIN
  -- Lock all candidate product rows deterministically (reserved products + Woo updated_stocks)
  PERFORM 1
  FROM public.products p
  WHERE p.store_id = p_store_id
    AND (
      p.id IN (
        SELECT sr.product_id
        FROM public.stock_reservations sr
        WHERE sr.store_id = p_store_id
          AND sr.channel_key = p_channel_key
          AND sr.order_reference = p_order_reference
          AND sr.status = 'reserved'
      )
      OR (
        p_updated_stocks IS NOT NULL
        AND jsonb_typeof(p_updated_stocks) = 'array'
        AND p.woo_product_id IN (
          SELECT (item->>'woo_product_id')::bigint
          FROM jsonb_array_elements(p_updated_stocks) AS item
          WHERE (item->>'woo_product_id') ~ '^\d+$'
        )
      )
    )
  ORDER BY p.id ASC
  FOR UPDATE;

  -- Step A: Apply authoritative post-sale stock quantities returned by WooCommerce order-create (if provided)
  IF p_updated_stocks IS NOT NULL AND jsonb_typeof(p_updated_stocks) = 'array' THEN
    FOR v_rec IN
      SELECT
        (item->>'woo_product_id')::bigint AS woo_product_id,
        GREATEST(0, (item->>'stock_quantity')::integer) AS stock_quantity
      FROM jsonb_array_elements(p_updated_stocks) AS item
      WHERE (item->>'woo_product_id') ~ '^\d+$'
        AND (item->>'stock_quantity') ~ '^-?\d+$'
    LOOP
      UPDATE public.products p
      SET
        stock_quantity = v_rec.stock_quantity,
        stock_status = CASE WHEN v_rec.stock_quantity > 0 THEN 'instock' ELSE 'outofstock' END,
        updated_at = now()
      WHERE p.store_id = p_store_id
        AND p.woo_product_id = v_rec.woo_product_id
      RETURNING p.id INTO v_pid;

      IF v_pid IS NOT NULL THEN
        v_updated_product_ids := array_append(v_updated_product_ids, v_pid);
        v_synced_products := v_synced_products + 1;
      END IF;
    END LOOP;
  END IF;

  -- Step B: Commit active reservations and decrement any remaining product not already synced by Woo response
  FOR v_rec IN
    WITH moved AS (
      UPDATE public.stock_reservations sr
      SET status = 'committed'
      WHERE sr.store_id = p_store_id
        AND sr.channel_key = p_channel_key
        AND sr.order_reference = p_order_reference
        AND sr.status = 'reserved'
      RETURNING sr.product_id, sr.quantity
    )
    SELECT product_id, SUM(quantity)::integer AS qty
    FROM moved
    GROUP BY product_id
  LOOP
    v_committed_count := v_committed_count + 1;
    IF NOT (v_rec.product_id = ANY (v_updated_product_ids)) THEN
      UPDATE public.products p
      SET
        stock_quantity = GREATEST(0, COALESCE(p.stock_quantity, 0) - v_rec.qty),
        stock_status = CASE
          WHEN GREATEST(0, COALESCE(p.stock_quantity, 0) - v_rec.qty) > 0 THEN 'instock'
          ELSE 'outofstock'
        END,
        updated_at = now()
      WHERE p.store_id = p_store_id
        AND p.id = v_rec.product_id
      RETURNING p.stock_quantity INTO v_new_qty;
      v_synced_products := v_synced_products + 1;
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'ok', true,
    'committed_products', v_committed_count,
    'synced_products', v_synced_products
  );
END;
$$;

REVOKE ALL ON FUNCTION public.commit_marketplace_order_reservations(uuid, text, text, jsonb) FROM PUBLIC, anon, authenticated;
