-- Fase 5C-2: Seed fail-closed module toggles for Google Shopping, Meta Catalog, and OpenAI Product Feed
-- Never enables feeds automatically on existing active stores (respects movilines holiday freeze)

INSERT INTO public.store_modules (store_id, module_key, enabled)
SELECT s.id, m.module_key, false
FROM public.stores s
CROSS JOIN (
  VALUES
    ('feed_google_shopping'),
    ('feed_meta_shop'),
    ('feed_openai_shopping')
) AS m(module_key)
ON CONFLICT (store_id, module_key) DO NOTHING;
