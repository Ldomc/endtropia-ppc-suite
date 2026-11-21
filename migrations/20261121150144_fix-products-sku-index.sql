-- Fix: Make SKU index non-unique to allow real-world WooCommerce stores
-- where duplicate SKUs exist across different product IDs.
-- The true unique identifier per store remains (store_id, woo_product_id).

DROP INDEX IF EXISTS public.idx_products_store_sku;

CREATE INDEX idx_products_store_sku ON public.products (store_id, sku)
  WHERE sku IS NOT NULL AND sku != '';
