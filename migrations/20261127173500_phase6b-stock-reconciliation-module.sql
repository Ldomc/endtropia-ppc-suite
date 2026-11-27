-- Fase 6B: Seed stock_reconciliation module toggle for all existing stores (audit & reservation release radar)
-- Idempotent; keeps all Mirakl / feed / order_auto_accept toggles untouched

INSERT INTO public.store_modules (store_id, module_key, enabled)
SELECT s.id, 'stock_reconciliation', true
FROM public.stores s
ON CONFLICT (store_id, module_key) DO NOTHING;
