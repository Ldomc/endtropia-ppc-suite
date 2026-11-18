-- Endtropia Hub — Scalability RPCs for Multi-Thousand-Store Workload
-- 1) Atomic single-roundtrip order ingestion preserving attribution on conversion_update
-- 2) Server-side SQL KPI/Attribution/Gateway aggregation returning ~2KB JSON instead of thousands of rows

CREATE OR REPLACE FUNCTION public.upsert_orders_batch(
  p_store_id uuid,
  p_orders jsonb
)
RETURNS integer
LANGUAGE plpgsql
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  rec record;
  v_is_update boolean;
  v_count integer := 0;
BEGIN
  IF p_orders IS NULL OR jsonb_typeof(p_orders) <> 'array' THEN
    RETURN 0;
  END IF;

  FOR rec IN
    SELECT *
    FROM jsonb_to_recordset(p_orders) AS x(
      event text,
      woo_order_id integer,
      woo_customer_id integer,
      revenue numeric(12,2),
      currency text,
      status text,
      first_platform text,
      first_detail text,
      last_platform text,
      last_detail text,
      landing_page text,
      device_type text,
      utm_source text,
      utm_medium text,
      utm_campaign text,
      utm_content text,
      utm_term text,
      click_id text,
      click_id_type text,
      first_touch_at timestamptz,
      days_to_purchase numeric(6,1),
      payment_method text,
      payment_method_title text,
      customer_name text,
      customer_email text,
      customer_phone text,
      customer_dni text,
      customer_address text,
      customer_city text,
      customer_postcode text,
      customer_ip text,
      ordered_at timestamptz
    )
  LOOP
    v_is_update := COALESCE(rec.event, '') = 'conversion_update';

    INSERT INTO public.orders (
      store_id,
      woo_order_id,
      woo_customer_id,
      revenue,
      currency,
      status,
      first_platform,
      first_detail,
      last_platform,
      last_detail,
      landing_page,
      device_type,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_content,
      utm_term,
      click_id,
      click_id_type,
      first_touch_at,
      days_to_purchase,
      payment_method,
      payment_method_title,
      customer_name,
      customer_email,
      customer_phone,
      customer_dni,
      customer_address,
      customer_city,
      customer_postcode,
      customer_ip,
      ordered_at
    ) VALUES (
      p_store_id,
      rec.woo_order_id,
      rec.woo_customer_id,
      COALESCE(rec.revenue, 0),
      COALESCE(NULLIF(upper(trim(rec.currency)), ''), 'EUR'),
      COALESCE(NULLIF(lower(trim(rec.status)), ''), 'pending'),
      COALESCE(NULLIF(trim(rec.first_platform), ''), 'Directo'),
      NULLIF(trim(rec.first_detail), ''),
      COALESCE(NULLIF(trim(rec.last_platform), ''), COALESCE(NULLIF(trim(rec.first_platform), ''), 'Directo')),
      NULLIF(trim(rec.last_detail), ''),
      NULLIF(trim(rec.landing_page), ''),
      NULLIF(trim(rec.device_type), ''),
      NULLIF(trim(rec.utm_source), ''),
      NULLIF(trim(rec.utm_medium), ''),
      NULLIF(trim(rec.utm_campaign), ''),
      NULLIF(trim(rec.utm_content), ''),
      NULLIF(trim(rec.utm_term), ''),
      NULLIF(trim(rec.click_id), ''),
      NULLIF(trim(rec.click_id_type), ''),
      rec.first_touch_at,
      COALESCE(rec.days_to_purchase, 0),
      NULLIF(trim(rec.payment_method), ''),
      NULLIF(trim(rec.payment_method_title), ''),
      NULLIF(trim(rec.customer_name), ''),
      NULLIF(lower(trim(rec.customer_email)), ''),
      NULLIF(trim(rec.customer_phone), ''),
      NULLIF(upper(trim(rec.customer_dni)), ''),
      NULLIF(trim(rec.customer_address), ''),
      NULLIF(trim(rec.customer_city), ''),
      NULLIF(trim(rec.customer_postcode), ''),
      NULLIF(trim(rec.customer_ip), ''),
      COALESCE(rec.ordered_at, now())
    )
    ON CONFLICT (store_id, woo_order_id) DO UPDATE SET
      woo_customer_id = COALESCE(EXCLUDED.woo_customer_id, public.orders.woo_customer_id),
      revenue = EXCLUDED.revenue,
      currency = COALESCE(NULLIF(EXCLUDED.currency, ''), public.orders.currency),
      status = EXCLUDED.status,
      first_platform = CASE
        WHEN v_is_update THEN public.orders.first_platform
        WHEN NULLIF(trim(rec.first_platform), '') IS NOT NULL THEN EXCLUDED.first_platform
        ELSE public.orders.first_platform
      END,
      first_detail = CASE
        WHEN v_is_update THEN public.orders.first_detail
        ELSE COALESCE(EXCLUDED.first_detail, public.orders.first_detail)
      END,
      last_platform = CASE
        WHEN v_is_update THEN public.orders.last_platform
        WHEN NULLIF(trim(rec.last_platform), '') IS NOT NULL THEN EXCLUDED.last_platform
        ELSE public.orders.last_platform
      END,
      last_detail = CASE
        WHEN v_is_update THEN public.orders.last_detail
        ELSE COALESCE(EXCLUDED.last_detail, public.orders.last_detail)
      END,
      landing_page = CASE
        WHEN v_is_update THEN public.orders.landing_page
        ELSE COALESCE(EXCLUDED.landing_page, public.orders.landing_page)
      END,
      device_type = CASE
        WHEN v_is_update THEN public.orders.device_type
        ELSE COALESCE(EXCLUDED.device_type, public.orders.device_type)
      END,
      utm_source = CASE
        WHEN v_is_update THEN public.orders.utm_source
        ELSE COALESCE(EXCLUDED.utm_source, public.orders.utm_source)
      END,
      utm_medium = CASE
        WHEN v_is_update THEN public.orders.utm_medium
        ELSE COALESCE(EXCLUDED.utm_medium, public.orders.utm_medium)
      END,
      utm_campaign = CASE
        WHEN v_is_update THEN public.orders.utm_campaign
        ELSE COALESCE(EXCLUDED.utm_campaign, public.orders.utm_campaign)
      END,
      utm_content = CASE
        WHEN v_is_update THEN public.orders.utm_content
        ELSE COALESCE(EXCLUDED.utm_content, public.orders.utm_content)
      END,
      utm_term = CASE
        WHEN v_is_update THEN public.orders.utm_term
        ELSE COALESCE(EXCLUDED.utm_term, public.orders.utm_term)
      END,
      click_id = CASE
        WHEN v_is_update THEN public.orders.click_id
        ELSE COALESCE(EXCLUDED.click_id, public.orders.click_id)
      END,
      click_id_type = CASE
        WHEN v_is_update THEN public.orders.click_id_type
        ELSE COALESCE(EXCLUDED.click_id_type, public.orders.click_id_type)
      END,
      first_touch_at = CASE
        WHEN v_is_update THEN public.orders.first_touch_at
        ELSE COALESCE(EXCLUDED.first_touch_at, public.orders.first_touch_at)
      END,
      days_to_purchase = CASE
        WHEN v_is_update THEN public.orders.days_to_purchase
        WHEN rec.days_to_purchase IS NOT NULL THEN EXCLUDED.days_to_purchase
        ELSE public.orders.days_to_purchase
      END,
      payment_method = COALESCE(EXCLUDED.payment_method, public.orders.payment_method),
      payment_method_title = COALESCE(EXCLUDED.payment_method_title, public.orders.payment_method_title),
      customer_name = COALESCE(EXCLUDED.customer_name, public.orders.customer_name),
      customer_email = COALESCE(EXCLUDED.customer_email, public.orders.customer_email),
      customer_phone = COALESCE(EXCLUDED.customer_phone, public.orders.customer_phone),
      customer_dni = COALESCE(EXCLUDED.customer_dni, public.orders.customer_dni),
      customer_address = COALESCE(EXCLUDED.customer_address, public.orders.customer_address),
      customer_city = COALESCE(EXCLUDED.customer_city, public.orders.customer_city),
      customer_postcode = COALESCE(EXCLUDED.customer_postcode, public.orders.customer_postcode),
      customer_ip = COALESCE(EXCLUDED.customer_ip, public.orders.customer_ip);

    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_orders_batch(uuid, jsonb) FROM PUBLIC, anon, authenticated;

-- 2. SQL KPI BUNDLE RPC (SECURITY INVOKER — runs under caller's RLS)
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
      revenue,
      lower(status) AS status,
      COALESCE(NULLIF(trim(first_platform), ''), 'Directo') AS first_platform,
      COALESCE(NULLIF(trim(last_platform), ''), COALESCE(NULLIF(trim(first_platform), ''), 'Directo')) AS last_platform,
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
  platform_agg AS (
    SELECT
      COALESCE(f.platform, l.platform) AS platform,
      COALESCE(f.first_orders, 0) AS first_orders,
      COALESCE(f.first_revenue, 0) AS first_revenue,
      COALESCE(l.last_orders, 0) AS last_orders,
      COALESCE(l.last_revenue, 0) AS last_revenue,
      COALESCE(f.assisted_orders, 0) AS assisted_orders
    FROM first_agg f
    FULL OUTER JOIN last_agg l ON l.platform = f.platform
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
        'assistedOrders', assisted_orders
      ))
      FROM platform_agg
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
