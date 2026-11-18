-- Migration: add_order_custom_fields
-- Description: Adds open jsonb column to public.orders for flexible store-specific metadata

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS custom_fields jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_orders_custom_fields_gin
  ON public.orders USING gin (custom_fields jsonb_path_ops);
