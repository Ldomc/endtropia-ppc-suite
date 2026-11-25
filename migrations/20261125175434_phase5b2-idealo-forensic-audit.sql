-- Endtropia Hub — Phase 5B-2 Forensic CPC Audit (Stock-at-Click, Click-Fraud Bursts, Daily Breakdown & Orders ROAS)
-- Note: InsForge executes each migration inside a transaction; do not add BEGIN/COMMIT.

-- 1. ADD FORENSIC SIGNALS TO CHANNEL_CLICKS
ALTER TABLE public.channel_clicks
  ADD COLUMN IF NOT EXISTS stock_at_click integer,
  ADD COLUMN IF NOT EXISTS price_at_click numeric(12,2),
  ADD COLUMN IF NOT EXISTS referer_source text NOT NULL DEFAULT 'direct'
    CHECK (referer_source IN ('idealo', 'direct', 'external')),
  ADD COLUMN IF NOT EXISTS device_type text NOT NULL DEFAULT 'desktop'
    CHECK (device_type IN ('mobile', 'desktop', 'tablet', 'bot')),
  ADD COLUMN IF NOT EXISTS is_suspicious_burst boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_channel_clicks_ip_burst
  ON public.channel_clicks (store_id, ip_hash, clicked_at DESC)
  WHERE ip_hash IS NOT NULL;

-- 2. REPLACE CLICK AUDIT RPC WITH FORENSIC KPIS, DAILY BREAKDOWN & ORDERS ROAS CROSS-CHECK
DROP FUNCTION IF EXISTS public.get_channel_click_audit(uuid, text, timestamptz, timestamptz, text, integer, integer);

CREATE OR REPLACE FUNCTION public.get_channel_click_audit(
  p_store_id uuid,
  p_channel_key text DEFAULT 'idealo',
  p_start timestamptz DEFAULT NULL,
  p_end timestamptz DEFAULT NULL,
  p_search text DEFAULT NULL,
  p_bleeders_only boolean DEFAULT false,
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
  v_orders_global jsonb;
  v_daily jsonb := '[]'::jsonb;
  v_total_products integer := 0;
  v_bleeder_count integer := 0;
  v_products jsonb := '[]'::jsonb;
BEGIN
  IF NOT public.has_store_role(p_store_id, ARRAY['owner', 'admin', 'viewer']) THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = '42501';
  END IF;

  -- 1. Global Click Forensic KPIs
  SELECT jsonb_build_object(
    'totalClicks', COUNT(*),
    'billableClicks', COUNT(*) FILTER (WHERE NOT is_bot AND NOT is_duplicate AND NOT is_suspicious_burst),
    'botClicks', COUNT(*) FILTER (WHERE is_bot),
    'duplicateClicks', COUNT(*) FILTER (WHERE NOT is_bot AND is_duplicate),
    'suspiciousBurstClicks', COUNT(*) FILTER (WHERE NOT is_bot AND NOT is_duplicate AND is_suspicious_burst),
    'suspiciousBurstCostEur', ROUND(COALESCE(SUM(cpc_eur) FILTER (WHERE NOT is_bot AND NOT is_duplicate AND is_suspicious_burst), 0)::numeric, 2),
    'outOfStockClicks', COUNT(*) FILTER (WHERE NOT is_bot AND NOT is_duplicate AND NOT is_suspicious_burst AND stock_at_click IS NOT NULL AND stock_at_click <= 0),
    'outOfStockCostEur', ROUND(COALESCE(SUM(cpc_eur) FILTER (WHERE NOT is_bot AND NOT is_duplicate AND NOT is_suspicious_burst AND stock_at_click IS NOT NULL AND stock_at_click <= 0), 0)::numeric, 2),
    'idealoRefererClicks', COUNT(*) FILTER (WHERE referer_source = 'idealo'),
    'nonIdealoRefererClicks', COUNT(*) FILTER (WHERE referer_source <> 'idealo'),
    'mobileClicks', COUNT(*) FILTER (WHERE NOT is_bot AND device_type IN ('mobile', 'tablet')),
    'desktopClicks', COUNT(*) FILTER (WHERE NOT is_bot AND device_type = 'desktop'),
    'estimatedCostEur', ROUND(COALESCE(SUM(cpc_eur) FILTER (WHERE NOT is_bot AND NOT is_duplicate AND NOT is_suspicious_burst), 0)::numeric, 2),
    'grossCostEur', ROUND(COALESCE(SUM(cpc_eur), 0)::numeric, 2),
    'avgCpcEur', CASE
      WHEN COUNT(*) FILTER (WHERE NOT is_bot AND NOT is_duplicate AND NOT is_suspicious_burst) > 0
      THEN ROUND((SUM(cpc_eur) FILTER (WHERE NOT is_bot AND NOT is_duplicate AND NOT is_suspicious_burst) / COUNT(*) FILTER (WHERE NOT is_bot AND NOT is_duplicate AND NOT is_suspicious_burst))::numeric, 4)
      ELSE 0
    END
  )
  INTO v_kpis
  FROM public.channel_clicks c
  WHERE c.store_id = p_store_id
    AND c.channel_key = p_channel_key
    AND (p_start IS NULL OR c.clicked_at >= p_start)
    AND (p_end IS NULL OR c.clicked_at < p_end);

  -- 2. Channel-wide Paid Orders Attributed to Idealo (only processing/completed per core business invariant)
  SELECT jsonb_build_object(
    'attributedOrders', COUNT(*)::integer,
    'attributedRevenueEur', ROUND(COALESCE(SUM(o.revenue), 0)::numeric, 2)
  )
  INTO v_orders_global
  FROM public.orders o
  WHERE o.store_id = p_store_id
    AND o.status IN ('processing', 'completed')
    AND (p_start IS NULL OR o.ordered_at >= p_start)
    AND (p_end IS NULL OR o.ordered_at < p_end)
    AND (
      lower(COALESCE(o.utm_source, '')) = lower(p_channel_key)
      OR lower(COALESCE(o.first_platform, '')) LIKE '%' || lower(p_channel_key) || '%'
      OR lower(COALESCE(o.last_platform, '')) LIKE '%' || lower(p_channel_key) || '%'
    );

  -- 3. Daily Breakdown (Europe/Madrid timezone) for invoice reconciliation
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'day', d.day_str,
        'totalClicks', d.total_clicks,
        'billableClicks', d.billable_clicks,
        'invalidClicks', d.invalid_clicks,
        'outOfStockClicks', d.oos_clicks,
        'estimatedCostEur', d.est_cost
      )
      ORDER BY d.day_str DESC
    ),
    '[]'::jsonb
  )
  INTO v_daily
  FROM (
    SELECT
      to_char(c.clicked_at AT TIME ZONE 'Europe/Madrid', 'YYYY-MM-DD') AS day_str,
      COUNT(*)::integer AS total_clicks,
      (COUNT(*) FILTER (WHERE NOT c.is_bot AND NOT c.is_duplicate AND NOT c.is_suspicious_burst))::integer AS billable_clicks,
      (COUNT(*) FILTER (WHERE c.is_bot OR c.is_duplicate OR c.is_suspicious_burst))::integer AS invalid_clicks,
      (COUNT(*) FILTER (WHERE NOT c.is_bot AND NOT c.is_duplicate AND NOT c.is_suspicious_burst AND c.stock_at_click IS NOT NULL AND c.stock_at_click <= 0))::integer AS oos_clicks,
      ROUND(COALESCE(SUM(c.cpc_eur) FILTER (WHERE NOT c.is_bot AND NOT c.is_duplicate AND NOT c.is_suspicious_burst), 0)::numeric, 2) AS est_cost
    FROM public.channel_clicks c
    WHERE c.store_id = p_store_id
      AND c.channel_key = p_channel_key
      AND (p_start IS NULL OR c.clicked_at >= p_start)
      AND (p_end IS NULL OR c.clicked_at < p_end)
    GROUP BY 1
    ORDER BY 1 DESC
    LIMIT 90
  ) d;

  -- 4. Per-Product Paginated Audit + SKU Orders ROAS + Bleeder Detection
  WITH sku_orders AS (
    SELECT
      lower(trim(o.utm_content)) AS sku_key,
      COUNT(*)::integer AS orders_count,
      ROUND(COALESCE(SUM(o.revenue), 0)::numeric, 2) AS revenue_eur
    FROM public.orders o
    WHERE o.store_id = p_store_id
      AND o.status IN ('processing', 'completed')
      AND o.utm_content IS NOT NULL AND trim(o.utm_content) <> ''
      AND (p_start IS NULL OR o.ordered_at >= p_start)
      AND (p_end IS NULL OR o.ordered_at < p_end)
      AND (
        lower(COALESCE(o.utm_source, '')) = lower(p_channel_key)
        OR lower(COALESCE(o.first_platform, '')) LIKE '%' || lower(p_channel_key) || '%'
        OR lower(COALESCE(o.last_platform, '')) LIKE '%' || lower(p_channel_key) || '%'
      )
    GROUP BY 1
  ),
  grouped AS (
    SELECT
      c.product_id,
      COALESCE(MAX(c.sku), '—') AS sku,
      COALESCE(MAX(p.title), MAX(c.sku), 'Producto sin título') AS title,
      COUNT(*)::integer AS total_clicks,
      (COUNT(*) FILTER (WHERE NOT c.is_bot AND NOT c.is_duplicate AND NOT c.is_suspicious_burst))::integer AS billable_clicks,
      (COUNT(*) FILTER (WHERE c.is_bot))::integer AS bot_clicks,
      (COUNT(*) FILTER (WHERE NOT c.is_bot AND c.is_duplicate))::integer AS duplicate_clicks,
      (COUNT(*) FILTER (WHERE NOT c.is_bot AND NOT c.is_duplicate AND c.is_suspicious_burst))::integer AS burst_clicks,
      (COUNT(*) FILTER (WHERE NOT c.is_bot AND NOT c.is_duplicate AND NOT c.is_suspicious_burst AND c.stock_at_click IS NOT NULL AND c.stock_at_click <= 0))::integer AS oos_clicks,
      ROUND(COALESCE(SUM(c.cpc_eur) FILTER (WHERE NOT c.is_bot AND NOT c.is_duplicate AND NOT c.is_suspicious_burst), 0)::numeric, 2) AS estimated_cost_eur
    FROM public.channel_clicks c
    LEFT JOIN public.products p
      ON p.id = c.product_id AND p.store_id = p_store_id
    WHERE c.store_id = p_store_id
      AND c.channel_key = p_channel_key
      AND (p_start IS NULL OR c.clicked_at >= p_start)
      AND (p_end IS NULL OR c.clicked_at < p_end)
    GROUP BY c.product_id, CASE WHEN c.product_id IS NULL THEN c.sku ELSE NULL END
  ),
  enriched AS (
    SELECT
      g.*,
      COALESCE(so.orders_count, 0)::integer AS orders_count,
      COALESCE(so.revenue_eur, 0)::numeric AS revenue_eur,
      (COALESCE(so.orders_count, 0) = 0 AND (g.billable_clicks >= 30 OR g.estimated_cost_eur >= 10)) AS is_bleeder
    FROM grouped g
    LEFT JOIN sku_orders so ON so.sku_key = lower(trim(g.sku))
  ),
  filtered AS (
    SELECT *
    FROM enriched e
    WHERE (v_search IS NULL OR e.title ILIKE '%' || v_search || '%' OR e.sku ILIKE '%' || v_search || '%')
      AND (NOT COALESCE(p_bleeders_only, false) OR e.is_bleeder)
  )
  SELECT
    (SELECT COUNT(*)::integer FROM enriched WHERE is_bleeder),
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
            'burstClicks', f.burst_clicks,
            'outOfStockClicks', f.oos_clicks,
            'estimatedCostEur', f.estimated_cost_eur,
            'ordersCount', f.orders_count,
            'revenueEur', f.revenue_eur,
            'isBleeder', f.is_bleeder
          )
        )
        FROM (
          SELECT *
          FROM filtered
          ORDER BY estimated_cost_eur DESC, billable_clicks DESC, sku ASC
          LIMIT v_limit OFFSET v_offset
        ) f
      ),
      '[]'::jsonb
    )
  INTO v_bleeder_count, v_total_products, v_products;

  RETURN v_kpis || v_orders_global || jsonb_build_object(
    'bleederCount', COALESCE(v_bleeder_count, 0),
    'totalProducts', COALESCE(v_total_products, 0),
    'topProducts', COALESCE(v_products, '[]'::jsonb),
    'dailyBreakdown', COALESCE(v_daily, '[]'::jsonb)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_channel_click_audit(uuid, text, timestamptz, timestamptz, text, boolean, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_channel_click_audit(uuid, text, timestamptz, timestamptz, text, boolean, integer, integer) TO authenticated;
