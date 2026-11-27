-- Endtropia Hub — Phase 5C-1: Mirakl MMP Carrefour & PhoneHouse Modules (Fail-Closed Seed)
-- Note: db-migrate executes each migration inside a transaction; do not add BEGIN/COMMIT.

INSERT INTO public.store_modules (store_id, module_key, enabled)
SELECT id, module_key, false
FROM public.stores
CROSS JOIN (VALUES ('marketplace_carrefour'), ('marketplace_phonehouse')) AS mods(module_key)
ON CONFLICT DO NOTHING;
