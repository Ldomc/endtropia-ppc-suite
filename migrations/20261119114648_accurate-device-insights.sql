-- Migration: accurate-device-insights
-- Description: Ensures device_agg only aggregates orders with an actual detected device, avoiding false desktop classification of unclassified historical orders.

CREATE OR REPLACE FUNCTION public.get_store_advanced_insights(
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
      revenue,
      lower(status) AS status,
      customer_city,
      NULLIF(trim(device_type), '') AS device_type,
      ordered_at
    FROM public.orders
    WHERE store_id = p_store_id
      AND public.has_store_role(p_store_id, ARRAY['owner', 'admin', 'viewer'])
      AND (p_start IS NULL OR ordered_at >= p_start)
      AND (p_end IS NULL OR ordered_at < p_end)
  ),
  heatmap_agg AS (
    SELECT
      extract(isodow FROM ordered_at)::int AS day_of_week,
      extract(hour FROM ordered_at)::int AS hour_of_day,
      count(*)::int AS total_orders,
      count(*) FILTER (WHERE status IN ('processing', 'completed'))::int AS paid_orders,
      round(COALESCE(sum(revenue) FILTER (WHERE status IN ('processing', 'completed')), 0)::numeric, 2) AS paid_revenue
    FROM scoped
    GROUP BY 1, 2
    ORDER BY 1, 2
  ),
  daily_agg AS (
    SELECT
      to_char(ordered_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS order_date,
      extract(isodow FROM ordered_at)::int AS day_of_week,
      extract(day FROM ordered_at)::int AS day_of_month,
      count(*)::int AS total_orders,
      count(*) FILTER (WHERE status IN ('processing', 'completed'))::int AS paid_orders,
      round(COALESCE(sum(revenue) FILTER (WHERE status IN ('processing', 'completed')), 0)::numeric, 2) AS paid_revenue
    FROM scoped
    GROUP BY 1, 2, 3
    ORDER BY 1 ASC
  ),
  city_agg AS (
    SELECT
      trim(customer_city) AS city,
      count(*)::int AS total_orders,
      count(*) FILTER (WHERE status IN ('processing', 'completed'))::int AS paid_orders,
      round(COALESCE(sum(revenue) FILTER (WHERE status IN ('processing', 'completed')), 0)::numeric, 2) AS paid_revenue,
      round(COALESCE(avg(revenue) FILTER (WHERE status IN ('processing', 'completed')), 0)::numeric, 2) AS aov
    FROM scoped
    WHERE customer_city IS NOT NULL AND trim(customer_city) <> ''
    GROUP BY trim(customer_city)
    ORDER BY paid_revenue DESC, paid_orders DESC
    LIMIT 10
  ),
  device_agg AS (
    SELECT
      device_type,
      count(*)::int AS total_orders,
      count(*) FILTER (WHERE status IN ('processing', 'completed'))::int AS paid_orders,
      round(COALESCE(sum(revenue) FILTER (WHERE status IN ('processing', 'completed')), 0)::numeric, 2) AS paid_revenue,
      round(COALESCE(avg(revenue) FILTER (WHERE status IN ('processing', 'completed')), 0)::numeric, 2) AS aov
    FROM scoped
    WHERE device_type IS NOT NULL
    GROUP BY device_type
    ORDER BY paid_revenue DESC
  )
  SELECT jsonb_build_object(
    'heatmap', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'dayOfWeek', day_of_week,
        'hourOfDay', hour_of_day,
        'totalOrders', total_orders,
        'paidOrders', paid_orders,
        'paidRevenue', paid_revenue
      ))
      FROM heatmap_agg
    ), '[]'::jsonb),
    'daily', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'date', order_date,
        'dayOfWeek', day_of_week,
        'dayOfMonth', day_of_month,
        'totalOrders', total_orders,
        'paidOrders', paid_orders,
        'paidRevenue', paid_revenue
      ))
      FROM daily_agg
    ), '[]'::jsonb),
    'cities', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'city', city,
        'totalOrders', total_orders,
        'paidOrders', paid_orders,
        'paidRevenue', paid_revenue,
        'aov', aov
      ))
      FROM city_agg
    ), '[]'::jsonb),
    'devices', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'device', device_type,
        'totalOrders', total_orders,
        'paidOrders', paid_orders,
        'paidRevenue', paid_revenue,
        'aov', aov
      ))
      FROM device_agg
    ), '[]'::jsonb)
  );
$$;

REVOKE ALL ON FUNCTION public.get_store_advanced_insights(uuid, timestamptz, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_store_advanced_insights(uuid, timestamptz, timestamptz) TO authenticated;
