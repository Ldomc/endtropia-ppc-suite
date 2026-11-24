-- Endtropia Hub — Get Distinct Store Categories RPC
-- Aggregates categories from products.attributes->'categories' for a store

CREATE OR REPLACE FUNCTION public.get_store_categories(p_store_id uuid)
RETURNS TABLE (
  id bigint,
  name text,
  slug text,
  product_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT 
    (c->>'id')::bigint AS id,
    c->>'name' AS name,
    c->>'slug' AS slug,
    COUNT(DISTINCT p.id) AS product_count
  FROM public.products p,
  jsonb_array_elements(
    CASE 
      WHEN jsonb_typeof(p.attributes->'categories') = 'array' THEN p.attributes->'categories'
      ELSE '[]'::jsonb
    END
  ) AS c
  WHERE p.store_id = p_store_id
    AND c->>'id' IS NOT NULL
  GROUP BY (c->>'id')::bigint, c->>'name', c->>'slug'
  ORDER BY c->>'name' ASC;
$$;

REVOKE ALL ON FUNCTION public.get_store_categories(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_store_categories(uuid) TO authenticated;
