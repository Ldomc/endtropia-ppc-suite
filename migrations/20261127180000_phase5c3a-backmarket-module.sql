-- Isla 5C-3a: Registrar módulo marketplace_backmarket desactivado por defecto en todas las tiendas
-- Mantiene freeze estricto de movilines (enabled = false)

INSERT INTO public.store_modules (store_id, module_key, enabled)
SELECT id, 'marketplace_backmarket', false
FROM public.stores
ON CONFLICT (store_id, module_key) DO NOTHING;
