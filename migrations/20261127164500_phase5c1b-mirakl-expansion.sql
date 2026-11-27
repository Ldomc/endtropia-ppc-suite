-- Fase 5C-1b: Seed fail-closed module toggles for Worten, El Corte Inglés, Conforama, Decathlon, and Pixmania
-- Zero automatic live activation on movilines or any existing store

INSERT INTO public.store_modules (store_id, module_key, enabled)
SELECT s.id, m.module_key, false
FROM public.stores s
CROSS JOIN (
  VALUES
    ('marketplace_worten'),
    ('marketplace_elcorteingles'),
    ('marketplace_conforama'),
    ('marketplace_decathlon'),
    ('marketplace_pixmania')
) AS m(module_key)
ON CONFLICT (store_id, module_key) DO NOTHING;
