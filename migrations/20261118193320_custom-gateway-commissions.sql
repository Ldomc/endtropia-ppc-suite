-- Migration: custom-gateway-commissions
-- Store-negotiated gateway fee overrides (percent rate + fixed fee EUR)

ALTER TABLE public.stores
  ADD COLUMN IF NOT EXISTS custom_commissions jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Allow authenticated owners and admins to update custom_commissions on their stores
GRANT UPDATE (name, domain, currency, active, custom_commissions) ON public.stores TO authenticated;
