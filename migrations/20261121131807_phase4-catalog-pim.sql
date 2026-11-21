-- Endtropia Hub — Phase 4: Master PIM Catalog, Store Modules & WooCommerce Sync
-- Note: InsForge executes each migration inside a transaction; do not add BEGIN/COMMIT.

-- 1. STORE MODULES (Super Admin Toggleable Capabilities)
CREATE TABLE public.store_modules (
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  module_key text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT store_modules_pk PRIMARY KEY (store_id, module_key)
);

CREATE TRIGGER trg_store_modules_immutable_store
  BEFORE UPDATE ON public.store_modules
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

CREATE TRIGGER trg_store_modules_updated_at
  BEFORE UPDATE ON public.store_modules
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

ALTER TABLE public.store_modules ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_modules FROM anon, authenticated;
GRANT SELECT ON public.store_modules TO authenticated;

CREATE POLICY store_modules_select_member ON public.store_modules
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

-- Seed default woo_sync module for all existing stores
INSERT INTO public.store_modules (store_id, module_key, enabled)
SELECT id, 'woo_sync', true FROM public.stores
ON CONFLICT DO NOTHING;

-- 2. PRODUCTS (Master PIM Catalog)
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  woo_product_id bigint NOT NULL,
  sku text,
  ean text,
  title text NOT NULL,
  slug text,
  product_url text,
  description text,
  short_description text,
  brand text,
  condition text NOT NULL DEFAULT 'new' CHECK (condition IN ('new', 'refurbished')),
  product_type text NOT NULL DEFAULT 'simple' CHECK (product_type IN ('simple', 'variable', 'variation')),
  parent_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  regular_price numeric(12,2) NOT NULL DEFAULT 0.00,
  sale_price numeric(12,2),
  stock_quantity integer NOT NULL DEFAULT 0,
  stock_status text NOT NULL DEFAULT 'instock' CHECK (stock_status IN ('instock', 'outofstock', 'onbackorder')),
  status text NOT NULL DEFAULT 'publish' CHECK (status IN ('publish', 'draft', 'pending', 'private')),
  vat_type text NOT NULL DEFAULT 'standard',
  image_url text,
  gallery_urls text[] NOT NULL DEFAULT ARRAY[]::text[],
  content_hash text,
  version integer NOT NULL DEFAULT 1,
  sync_status text NOT NULL DEFAULT 'synced' CHECK (sync_status IN ('synced', 'pending', 'error')),
  last_sync_error text,
  last_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT products_store_woo_id_unique UNIQUE (store_id, woo_product_id)
);

CREATE UNIQUE INDEX idx_products_store_sku ON public.products (store_id, sku) 
  WHERE sku IS NOT NULL AND sku != '';
CREATE INDEX idx_products_store_search ON public.products (store_id, stock_status, status);
CREATE INDEX idx_products_store_title ON public.products (store_id, title);
CREATE INDEX idx_products_store_parent ON public.products (store_id, parent_id);

CREATE TRIGGER trg_products_immutable_store
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.products FROM anon, authenticated;
GRANT SELECT ON public.products TO authenticated;
GRANT UPDATE (
  regular_price, sale_price, stock_quantity, stock_status, 
  status, title, description, short_description, 
  sync_status, last_sync_error, last_synced_at, updated_at
) ON public.products TO authenticated;

CREATE POLICY products_select_member ON public.products
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

CREATE POLICY products_update_owner_admin ON public.products
  FOR UPDATE TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));

-- 3. PRODUCT CHANNEL OVERRIDES (Independent Marketplace Overrides)
CREATE TABLE public.product_channel_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  channel_key text NOT NULL,
  custom_title text,
  custom_description text,
  custom_price numeric(12,2),
  safety_stock integer NOT NULL DEFAULT 0,
  publish_status text NOT NULL DEFAULT 'published' CHECK (publish_status IN ('published', 'paused', 'excluded')),
  external_listing_id text,
  marketplace_stock integer,
  sync_status text NOT NULL DEFAULT 'synced' CHECK (sync_status IN ('synced', 'pending', 'error')),
  last_sync_error text,
  last_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT overrides_store_product_channel_unique UNIQUE (store_id, product_id, channel_key)
);

CREATE INDEX idx_channel_overrides_lookup ON public.product_channel_overrides (store_id, channel_key, sync_status);

CREATE TRIGGER trg_channel_overrides_immutable_store
  BEFORE UPDATE ON public.product_channel_overrides
  FOR EACH ROW EXECUTE FUNCTION public.prevent_store_id_change();

CREATE TRIGGER trg_channel_overrides_updated_at
  BEFORE UPDATE ON public.product_channel_overrides
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

ALTER TABLE public.product_channel_overrides ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.product_channel_overrides FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_channel_overrides TO authenticated;

CREATE POLICY overrides_select_member ON public.product_channel_overrides
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

CREATE POLICY overrides_write_owner_admin ON public.product_channel_overrides
  FOR ALL TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_store_role(store_id, ARRAY['owner', 'admin']));

-- 4. STOCK RESERVATIONS (Ephemeral Concurrency Buffer)
CREATE TABLE public.stock_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  channel_key text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  order_reference text,
  status text NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'committed', 'released')),
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_stock_reservations_active ON public.stock_reservations (product_id, status)
  WHERE status = 'reserved';

ALTER TABLE public.stock_reservations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.stock_reservations FROM anon, authenticated;
GRANT SELECT ON public.stock_reservations TO authenticated;

CREATE POLICY reservations_select_member ON public.stock_reservations
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

-- 5. SYSTEM JOBS (Transactional Task Queue with SKIP LOCKED pattern)
CREATE TABLE public.system_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  job_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  idempotency_key text UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  attempts integer NOT NULL DEFAULT 0,
  max_attempts integer NOT NULL DEFAULT 5,
  run_at timestamptz NOT NULL DEFAULT now(),
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_system_jobs_queue ON public.system_jobs (status, run_at)
  WHERE status = 'pending';
CREATE INDEX idx_system_jobs_store ON public.system_jobs (store_id, job_type, created_at DESC);

CREATE TRIGGER trg_system_jobs_updated_at
  BEFORE UPDATE ON public.system_jobs
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

ALTER TABLE public.system_jobs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.system_jobs FROM anon, authenticated;
GRANT SELECT ON public.system_jobs TO authenticated;

CREATE POLICY jobs_select_member ON public.system_jobs
  FOR SELECT TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

-- 6. RPC: BATCH UPSERT OF PRODUCTS FROM WOOCOMMERCE PULL FEED
CREATE OR REPLACE FUNCTION public.upsert_products_batch(
  p_store_id uuid,
  p_products jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  rec record;
  v_inserted integer := 0;
  v_updated integer := 0;
  v_unchanged integer := 0;
  v_current_hash text;
BEGIN
  IF p_products IS NULL OR jsonb_typeof(p_products) <> 'array' THEN
    RETURN jsonb_build_object('inserted', 0, 'updated', 0, 'unchanged', 0);
  END IF;

  FOR rec IN
    SELECT *
    FROM jsonb_to_recordset(p_products) AS x(
      woo_product_id bigint,
      sku text,
      ean text,
      title text,
      slug text,
      product_url text,
      description text,
      short_description text,
      brand text,
      condition text,
      product_type text,
      attributes jsonb,
      regular_price numeric(12,2),
      sale_price numeric(12,2),
      stock_quantity integer,
      stock_status text,
      status text,
      vat_type text,
      image_url text,
      gallery_urls text[],
      content_hash text
    )
  LOOP
    SELECT content_hash INTO v_current_hash
    FROM public.products
    WHERE store_id = p_store_id AND woo_product_id = rec.woo_product_id;

    IF NOT FOUND THEN
      INSERT INTO public.products (
        store_id, woo_product_id, sku, ean, title, slug, product_url,
        description, short_description, brand, condition, product_type,
        attributes, regular_price, sale_price, stock_quantity, stock_status,
        status, vat_type, image_url, gallery_urls, content_hash, sync_status, last_synced_at
      ) VALUES (
        p_store_id, rec.woo_product_id, rec.sku, rec.ean, rec.title, rec.slug, rec.product_url,
        rec.description, rec.short_description, rec.brand, COALESCE(rec.condition, 'new'), COALESCE(rec.product_type, 'simple'),
        COALESCE(rec.attributes, '{}'::jsonb), COALESCE(rec.regular_price, 0.00), rec.sale_price, COALESCE(rec.stock_quantity, 0),
        COALESCE(rec.stock_status, 'instock'), COALESCE(rec.status, 'publish'), COALESCE(rec.vat_type, 'standard'),
        rec.image_url, COALESCE(rec.gallery_urls, ARRAY[]::text[]), rec.content_hash, 'synced', now()
      );
      v_inserted := v_inserted + 1;
    ELSIF v_current_hash IS DISTINCT FROM rec.content_hash THEN
      UPDATE public.products
      SET
        sku = COALESCE(rec.sku, products.sku),
        ean = COALESCE(rec.ean, products.ean),
        title = rec.title,
        slug = COALESCE(rec.slug, products.slug),
        product_url = COALESCE(rec.product_url, products.product_url),
        description = COALESCE(rec.description, products.description),
        short_description = COALESCE(rec.short_description, products.short_description),
        brand = COALESCE(rec.brand, products.brand),
        condition = COALESCE(rec.condition, products.condition),
        product_type = COALESCE(rec.product_type, products.product_type),
        attributes = COALESCE(rec.attributes, products.attributes),
        regular_price = COALESCE(rec.regular_price, products.regular_price),
        sale_price = rec.sale_price,
        stock_quantity = COALESCE(rec.stock_quantity, products.stock_quantity),
        stock_status = COALESCE(rec.stock_status, products.stock_status),
        status = COALESCE(rec.status, products.status),
        image_url = COALESCE(rec.image_url, products.image_url),
        gallery_urls = COALESCE(rec.gallery_urls, products.gallery_urls),
        content_hash = rec.content_hash,
        version = products.version + 1,
        sync_status = 'synced',
        last_sync_error = NULL,
        last_synced_at = now()
      WHERE store_id = p_store_id AND woo_product_id = rec.woo_product_id;
      v_updated := v_updated + 1;
    ELSE
      -- Hash matches: touch timestamp and mark clean
      UPDATE public.products
      SET last_synced_at = now(), sync_status = 'synced', last_sync_error = NULL
      WHERE store_id = p_store_id AND woo_product_id = rec.woo_product_id;
      v_unchanged := v_unchanged + 1;
    END IF;
  END LOOP;

  RETURN jsonb_build_object('inserted', v_inserted, 'updated', v_updated, 'unchanged', v_unchanged);
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_products_batch(uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.upsert_products_batch(uuid, jsonb) TO authenticated;
