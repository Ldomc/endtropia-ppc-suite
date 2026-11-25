-- Endtropia Hub — Phase 5B-2 Hardening: Scalable SQL Click Audit RPC
-- Note: InsForge executes each migration inside a transaction; do not add BEGIN/COMMIT.

CREATE OR REPLACE FUNCTION public.get_channel_click_audit(
  p_store_id uuid,
  p_channel_key text DEFAULT 'idealo',
  p_start timestamptz DEFAULT NULL,
  p_end timestamptz DEFAULT NULL,
  p_search text DEFAULT NULL,
  p_limit integer DEFAULT 25,
  p_offset integer DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_limit integer := LEAST(GREATEST(COALESCE(p_limit, 25), 1), 5000);
  v_offset integer := GREATEST(COALESCE(p_offset, 0), 0);
  v_search text := NULLIF(trim(COALESCE(p_search, '')), '');
  v_kpis jsonb;
  v_total_products integer := 0;
  v_products jsonb := '[]'::jsonb;
BEGIN
  IF NOT public.has_store_role(p_store_id, ARRAY['owner', 'admin', 'viewer']) THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = '42501';
  END IF;

  -- 1. Global KPIs across the full date window (scales to millions of rows via index)
  SELECT jsonb_build_object(
    'totalClicks', COUNT(*),
    'billableClicks', COUNT(*) FILTER (WHERE NOT is_bot AND NOT is_duplicate),
    'botClicks', COUNT(*) FILTER (WHERE is_bot),
    'duplicateClicks', COUNT(*) FILTER (WHERE NOT is_bot AND is_duplicate),
    'estimatedCostEur', ROUND(COALESCE(SUM(cpc_eur) FILTER (WHERE NOT is_bot AND NOT is_duplicate), 0)::numeric, 2),
    'grossCostEur', ROUND(COALESCE(SUM(cpc_eur), 0)::numeric, 2),
    'avgCpcEur', CASE
      WHEN COUNT(*) FILTER (WHERE NOT is_bot AND NOT is_duplicate) > 0
      THEN ROUND((SUM(cpc_eur) FILTER (WHERE NOT is_bot AND NOT is_duplicate) / COUNT(*) FILTER (WHERE NOT is_bot AND NOT is_duplicate))::numeric, 4)
      ELSE 0
    END
  )
  INTO v_kpis
  FROM public.channel_clicks c
  WHERE c.store_id = p_store_id
    AND c.channel_key = p_channel_key
    AND (p_start IS NULL OR c.clicked_at >= p_start)
    AND (p_end IS NULL OR c.clicked_at < p_end);

  -- 2. Paginated per-product aggregation with optional title/SKU search
  WITH grouped AS (
    SELECT
      c.product_id,
      COALESCE(MAX(c.sku), '—') AS sku,
      COALESCE(MAX(p.title), MAX(c.sku), 'Producto sin título') AS title,
      COUNT(*)::integer AS total_clicks,
      (COUNT(*) FILTER (WHERE NOT c.is_bot AND NOT c.is_duplicate))::integer AS billable_clicks,
      (COUNT(*) FILTER (WHERE c.is_bot))::integer AS bot_clicks,
      (COUNT(*) FILTER (WHERE NOT c.is_bot AND c.is_duplicate))::integer AS duplicate_clicks,
      ROUND(COALESCE(SUM(c.cpc_eur) FILTER (WHERE NOT c.is_bot AND NOT c.is_duplicate), 0)::numeric, 2) AS estimated_cost_eur
    FROM public.channel_clicks c
    LEFT JOIN public.products p
      ON p.id = c.product_id AND p.store_id = p_store_id
    WHERE c.store_id = p_store_id
      AND c.channel_key = p_channel_key
      AND (p_start IS NULL OR c.clicked_at >= p_start)
      AND (p_end IS NULL OR c.clicked_at < p_end)
    GROUP BY c.product_id, CASE WHEN c.product_id IS NULL THEN c.sku ELSE NULL END
  ),
  filtered AS (
    SELECT *
    FROM grouped g
    WHERE v_search IS NULL
       OR g.title ILIKE '%' || v_search || '%'
       OR g.sku ILIKE '%' || v_search || '%'
  )
  SELECT
    (SELECT COUNT(*)::integer FROM filtered),
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'productId', f.product_id,
            'sku', f.sku,
            'title', f.title,
            'totalClicks', f.total_clicks,
            'billableClicks', f.billable_clicks,
            'botClicks', f.bot_clicks,
            'duplicateClicks', f.duplicate_clicks,
            'estimatedCostEur', f.estimated_cost_eur
          )
        )
        FROM (
          SELECT *
          FROM filtered
          ORDER BY billable_clicks DESC, total_clicks DESC, sku ASC
          LIMIT v_limit OFFSET v_offset
        ) f
      ),
      '[]'::jsonb
    )
  INTO v_total_products, v_products;

  RETURN v_kpis || jsonb_build_object(
    'totalProducts', COALESCE(v_total_products, 0),
    'topProducts', COALESCE(v_products, '[]'::jsonb)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_channel_click_audit(uuid, text, timestamptz, timestamptz, text, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_channel_click_audit(uuid, text, timestamptz, timestamptz, text, integer, integer) TO authenticated;
