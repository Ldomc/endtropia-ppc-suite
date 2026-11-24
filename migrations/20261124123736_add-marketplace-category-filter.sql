-- Endtropia Hub — Universal Marketplace Category Filter
-- Adds category filtering controls to store_marketplace_configs

ALTER TABLE public.store_marketplace_configs
  ADD COLUMN IF NOT EXISTS category_filter_mode text NOT NULL DEFAULT 'all' CHECK (category_filter_mode IN ('all', 'include', 'exclude')),
  ADD COLUMN IF NOT EXISTS selected_categories text[] NOT NULL DEFAULT ARRAY[]::text[];
