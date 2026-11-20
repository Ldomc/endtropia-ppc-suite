-- Update get_store_kpi_bundle to return platform-level firstDetails and lastDetails
-- Includes sub-detail aggregates (orders, revenue) and array of woo_order_ids for drill-down.

CREATE OR REPLACE FUNCTION public.get_store_kpi_bundle(
  p_store_id uuid,
  p_start timestamptz DEFAULT NULL,
  p_end timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = pg_catalog, public, pg_temp
AS $$
  WITH scoped AS (
    SELECT
      id,
      woo_order_id,
      ordered_at,
      revenue,
      lower(status) AS status,
      COALESCE(NULLIF(trim(first_platform), ''), 'Directo') AS first_platform,
      COALESCE(NULLIF(trim(first_detail), ''), '') AS first_detail,
      COALESCE(NULLIF(trim(last_platform), ''), COALESCE(NULLIF(trim(first_platform), ''), 'Directo')) AS last_platform,
      COALESCE(NULLIF(trim(last_detail), ''), '') AS last_detail,
      COALESCE(days_to_purchase, 0) AS days_to_purchase,
      payment_method,
      payment_method_title
    FROM public.orders
    WHERE store_id = p_store_id
      AND public.has_store_role(p_store_id, ARRAY['owner', 'admin', 'viewer'])
      AND (p_start IS NULL OR ordered_at >= p_start)
      AND (p_end IS NULL OR ordered_at < p_end)
  ),
  kpi_agg AS (
    SELECT
      count(*)::int AS total_orders,
      count(*) FILTER (WHERE status IN ('processing', 'completed'))::int AS paid_orders,
      count(*) FILTER (WHERE status IN ('failed', 'cancelled', 'refunded'))::int AS failed_orders,
      count(*) FILTER (WHERE status NOT IN ('processing', 'completed', 'failed', 'cancelled', 'refunded'))::int AS pending_orders,
      round(COALESCE(sum(revenue) FILTER (WHERE status IN ('processing', 'completed')), 0)::numeric, 2) AS paid_revenue,
      round(COALESCE(sum(revenue) FILTER (WHERE status IN ('failed', 'cancelled', 'refunded')), 0)::numeric, 2) AS failed_revenue,
      round(COALESCE(avg(days_to_purchase) FILTER (WHERE status IN ('processing', 'completed')), 0)::numeric, 1) AS avg_days
    FROM scoped
  ),
  paid_only AS (
    SELECT * FROM scoped WHERE status IN ('processing', 'completed')
  ),
  first_agg AS (
    SELECT
      first_platform AS platform,
      count(*)::int AS first_orders,
      round(COALESCE(sum(revenue), 0)::numeric, 2) AS first_revenue,
      count(*) FILTER (WHERE first_platform <> last_platform OR days_to_purchase >= 1)::int AS assisted_orders
    FROM paid_only
    GROUP BY first_platform
  ),
  last_agg AS (
    SELECT
      last_platform AS platform,
      count(*)::int AS last_orders,
      round(COALESCE(sum(revenue), 0)::numeric, 2) AS last_revenue
    FROM paid_only
    GROUP BY last_platform
  ),
  first_detail_agg AS (
    SELECT
      first_platform AS platform,
      COALESCE(NULLIF(trim(first_detail), ''), 'Sin detalle / URL directa') AS detail,
      count(*)::int AS orders,
      round(COALESCE(sum(revenue), 0)::numeric, 2) AS revenue,
      COALESCE(jsonb_agg(woo_order_id ORDER BY ordered_at DESC) FILTER (WHERE woo_order_id IS NOT NULL), '[]'::jsonb) AS order_ids
    FROM paid_only
    GROUP BY first_platform, COALESCE(NULLIF(trim(first_detail), ''), 'Sin detalle / URL directa')
  ),
  last_detail_agg AS (
    SELECT
      last_platform AS platform,
      COALESCE(NULLIF(trim(last_detail), ''), 'Sin detalle / URL directa') AS detail,
      count(*)::int AS orders,
      round(COALESCE(sum(revenue), 0)::numeric, 2) AS revenue,
      COALESCE(jsonb_agg(woo_order_id ORDER BY ordered_at DESC) FILTER (WHERE woo_order_id IS NOT NULL), '[]'::jsonb) AS order_ids
    FROM paid_only
    GROUP BY last_platform, COALESCE(NULLIF(trim(last_detail), ''), 'Sin detalle / URL directa')
  ),
  platform_first_details AS (
    SELECT
      platform,
      jsonb_agg(jsonb_build_object(
        'detail', detail,
        'orders', orders,
        'revenue', revenue,
        'orderIds', order_ids
      ) ORDER BY orders DESC) AS details
    FROM first_detail_agg
    GROUP BY platform
  ),
  platform_last_details AS (
    SELECT
      platform,
      jsonb_agg(jsonb_build_object(
        'detail', detail,
        'orders', orders,
        'revenue', revenue,
        'orderIds', order_ids
      ) ORDER BY orders DESC) AS details
    FROM last_detail_agg
    GROUP BY platform
  ),
  platform_agg AS (
    SELECT
      COALESCE(f.platform, l.platform) AS platform,
      COALESCE(f.first_orders, 0) AS first_orders,
      COALESCE(f.first_revenue, 0) AS first_revenue,
      COALESCE(l.last_orders, 0) AS last_orders,
      COALESCE(l.last_revenue, 0) AS last_revenue,
      COALESCE(f.assisted_orders, 0) AS assisted_orders,
      COALESCE(fd.details, '[]'::jsonb) AS first_details,
      COALESCE(ld.details, '[]'::jsonb) AS last_details
    FROM first_agg f
    FULL OUTER JOIN last_agg l ON l.platform = f.platform
    LEFT JOIN platform_first_details fd ON fd.platform = COALESCE(f.platform, l.platform)
    LEFT JOIN platform_last_details ld ON ld.platform = COALESCE(f.platform, l.platform)
  ),
  cross_flow_agg AS (
    SELECT
      first_platform AS from_platform,
      last_platform AS to_platform,
      count(*)::int AS orders,
      round(COALESCE(sum(revenue), 0)::numeric, 2) AS revenue
    FROM paid_only
    GROUP BY first_platform, last_platform
    ORDER BY count(*) DESC
  ),
  gateway_agg AS (
    SELECT
      COALESCE(payment_method, '') AS payment_method,
      COALESCE(payment_method_title, '') AS payment_method_title,
      count(*)::int AS total_attempts,
      count(*) FILTER (WHERE status IN ('processing', 'completed'))::int AS paid_orders,
      count(*) FILTER (WHERE status IN ('failed', 'cancelled', 'refunded'))::int AS failed_orders,
      round(COALESCE(sum(revenue) FILTER (WHERE status IN ('processing', 'completed')), 0)::numeric, 2) AS paid_revenue,
      round(COALESCE(sum(revenue) FILTER (WHERE status IN ('failed', 'cancelled', 'refunded')), 0)::numeric, 2) AS trapped_revenue
    FROM scoped
    GROUP BY COALESCE(payment_method, ''), COALESCE(payment_method_title, '')
  ),
  distinct_platforms AS (
    SELECT DISTINCT first_platform AS platform FROM scoped ORDER BY first_platform
  )
  SELECT jsonb_build_object(
    'kpi', (
      SELECT jsonb_build_object(
        'totalOrders', total_orders,
        'paidOrders', paid_orders,
        'failedOrders', failed_orders,
        'pendingOrders', pending_orders,
        'paidRevenue', paid_revenue,
        'failedRevenue', failed_revenue,
        'aov', CASE WHEN paid_orders > 0 THEN round((paid_revenue / paid_orders)::numeric, 2) ELSE 0 END,
        'closeRatePct', CASE WHEN total_orders > 0 THEN round(((paid_orders::numeric / total_orders) * 100), 1) ELSE 0 END,
        'avgDaysToPurchase', avg_days
      )
      FROM kpi_agg
    ),
    'platforms', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'platform', platform,
        'firstTouchOrders', first_orders,
        'firstTouchRevenue', first_revenue,
        'lastTouchOrders', last_orders,
        'lastTouchRevenue', last_revenue,
        'assistedOrders', assisted_orders,
        'firstDetails', first_details,
        'lastDetails', last_details
      ))
      FROM platform_agg
    ), '[]'::jsonb),
    'crossFlow', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'fromPlatform', from_platform,
        'toPlatform', to_platform,
        'orders', orders,
        'revenue', revenue
      ))
      FROM cross_flow_agg
    ), '[]'::jsonb),
    'gateways', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'paymentMethod', payment_method,
        'paymentMethodTitle', payment_method_title,
        'totalAttempts', total_attempts,
        'paidOrders', paid_orders,
        'failedOrders', failed_orders,
        'paidRevenue', paid_revenue,
        'trappedRevenue', trapped_revenue
      ))
      FROM gateway_agg
    ), '[]'::jsonb),
    'distinctPlatforms', COALESCE((
      SELECT jsonb_agg(platform) FROM distinct_platforms
    ), '[]'::jsonb)
  );
$$;

REVOKE ALL ON FUNCTION public.get_store_kpi_bundle(uuid, timestamptz, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_store_kpi_bundle(uuid, timestamptz, timestamptz) TO authenticated;
