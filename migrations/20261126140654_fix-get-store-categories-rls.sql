-- Endtropia Hub — Fix multi-tenant IDOR on get_store_categories RPC
-- Switches from SECURITY DEFINER (unfiltered) to SECURITY INVOKER so public.products RLS
-- enforces public.has_store_role() for authenticated callers while admin server calls keep working.
-- Note: InsForge executes each migration inside a transaction; do not add BEGIN/COMMIT.

CREATE OR REPLACE FUNCTION public.get_store_categories(p_store_id uuid)
RETURNS TABLE (
  id bigint,
  name text,
  slug text,
  parent_id bigint,
  product_count bigint
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT
    (c->>'id')::bigint AS id,
    MAX(c->>'name') AS name,
    MAX(c->>'slug') AS slug,
    COALESCE(
      MAX(CASE WHEN (c->>'parent') ~ '^\d+$' THEN (c->>'parent')::bigint ELSE 0 END),
      0
    ) AS parent_id,
    COUNT(DISTINCT p.id) AS product_count
  FROM public.products p,
  jsonb_array_elements(
    CASE
      WHEN jsonb_typeof(p.attributes->'categories') = 'array' THEN p.attributes->'categories'
      ELSE '[]'::jsonb
    END
  ) AS c
  WHERE p.store_id = p_store_id
    AND (c->>'id') ~ '^\d+$'
  GROUP BY (c->>'id')::bigint
  ORDER BY MAX(c->>'name') ASC;
$$;

REVOKE ALL ON FUNCTION public.get_store_categories(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_store_categories(uuid) TO authenticated;
