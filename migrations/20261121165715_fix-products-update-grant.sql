-- Grant UPDATE on all editable columns of public.products to authenticated
-- Guarded by products_update_owner_admin RLS policy: only owner and admin can update.

GRANT UPDATE (
  regular_price, sale_price, stock_quantity, stock_status,
  status, title, slug, product_url, description, short_description,
  brand, condition, product_type, attributes, sku, ean, vat_type,
  image_url, gallery_urls, content_hash, version,
  sync_status, last_sync_error, last_synced_at, updated_at
) ON public.products TO authenticated;
