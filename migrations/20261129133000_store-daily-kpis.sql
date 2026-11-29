-- Bloque 4: Pre-aggregated daily KPI table for multi-tenant scale
-- Supports fast historical reads without scanning raw public.orders rows.

CREATE TABLE public.store_daily_kpis (
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  kpi_date date NOT NULL,
  total_orders integer NOT NULL DEFAULT 0,
  paid_orders integer NOT NULL DEFAULT 0,
  failed_orders integer NOT NULL DEFAULT 0,
  pending_orders integer NOT NULL DEFAULT 0,
  paid_revenue numeric(12,2) NOT NULL DEFAULT 0,
  failed_revenue numeric(12,2) NOT NULL DEFAULT 0,
  avg_days_to_purchase numeric(6,1) NOT NULL DEFAULT 0,
  platform_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (store_id, kpi_date)
);

CREATE INDEX idx_store_daily_kpis_store_date
  ON public.store_daily_kpis (store_id, kpi_date DESC);

CREATE TRIGGER trg_store_daily_kpis_immutable_store
  BEFORE UPDATE ON public.store_daily_kpis
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_store_id_change();

ALTER TABLE public.store_daily_kpis ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.store_daily_kpis FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.store_daily_kpis TO authenticated;

CREATE POLICY "store_daily_kpis_select"
  ON public.store_daily_kpis
  FOR SELECT
  TO authenticated
  USING (public.has_store_role(store_id, ARRAY['owner', 'admin', 'viewer']));

-- Idempotent daily aggregation RPC executed by system_jobs worker (admin role)
CREATE OR REPLACE FUNCTION public.refresh_store_daily_kpis(
  p_store_id uuid,
  p_from_date date DEFAULT NULL
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_upserted integer := 0;
BEGIN
  IF p_store_id IS NULL THEN
    RAISE EXCEPTION 'p_store_id is required';
  END IF;

  -- Remove dates within refresh window that no longer have orders
  DELETE FROM public.store_daily_kpis d
  WHERE d.store_id = p_store_id
    AND (p_from_date IS NULL OR d.kpi_date >= p_from_date)
    AND NOT EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.store_id = p_store_id
        AND (o.ordered_at AT TIME ZONE 'UTC')::date = d.kpi_date
    );

  WITH daily_orders AS (
    SELECT
      (o.ordered_at AT TIME ZONE 'UTC')::date AS kpi_date,
      lower(o.status) AS status,
      o.revenue,
      COALESCE(o.days_to_purchase, 0) AS days_to_purchase,
      COALESCE(NULLIF(trim(o.first_platform), ''), 'Directo') AS first_platform
    FROM public.orders o
    WHERE o.store_id = p_store_id
      AND (p_from_date IS NULL OR (o.ordered_at AT TIME ZONE 'UTC')::date >= p_from_date)
  ),
  daily_platform AS (
    SELECT
      kpi_date,
      jsonb_object_agg(
        first_platform,
        jsonb_build_object(
          'paid_orders', paid_orders,
          'paid_revenue', paid_revenue
        )
      ) AS breakdown
    FROM (
      SELECT
        kpi_date,
        first_platform,
        count(*) FILTER (WHERE status IN ('processing', 'completed'))::int AS paid_orders,
        round(COALESCE(sum(revenue) FILTER (WHERE status IN ('processing', 'completed')), 0)::numeric, 2) AS paid_revenue
      FROM daily_orders
      GROUP BY kpi_date, first_platform
    ) p
    GROUP BY kpi_date
  ),
  aggregated AS (
    SELECT
      d.kpi_date,
      count(*)::int AS total_orders,
      count(*) FILTER (WHERE d.status IN ('processing', 'completed'))::int AS paid_orders,
      count(*) FILTER (WHERE d.status IN ('failed', 'cancelled', 'refunded'))::int AS failed_orders,
      count(*) FILTER (WHERE d.status NOT IN ('processing', 'completed', 'failed', 'cancelled', 'refunded'))::int AS pending_orders,
      round(COALESCE(sum(d.revenue) FILTER (WHERE d.status IN ('processing', 'completed')), 0)::numeric, 2) AS paid_revenue,
      round(COALESCE(sum(d.revenue) FILTER (WHERE d.status IN ('failed', 'cancelled', 'refunded')), 0)::numeric, 2) AS failed_revenue,
      round(COALESCE(avg(d.days_to_purchase) FILTER (WHERE d.status IN ('processing', 'completed')), 0)::numeric, 1) AS avg_days_to_purchase,
      COALESCE(dp.breakdown, '{}'::jsonb) AS platform_breakdown
    FROM daily_orders d
    LEFT JOIN daily_platform dp ON dp.kpi_date = d.kpi_date
    GROUP BY d.kpi_date, dp.breakdown
  )
  INSERT INTO public.store_daily_kpis (
    store_id,
    kpi_date,
    total_orders,
    paid_orders,
    failed_orders,
    pending_orders,
    paid_revenue,
    failed_revenue,
    avg_days_to_purchase,
    platform_breakdown,
    updated_at
  )
  SELECT
    p_store_id,
    a.kpi_date,
    a.total_orders,
    a.paid_orders,
    a.failed_orders,
    a.pending_orders,
    a.paid_revenue,
    a.failed_revenue,
    a.avg_days_to_purchase,
    a.platform_breakdown,
    now()
  FROM aggregated a
  ON CONFLICT (store_id, kpi_date) DO UPDATE SET
    total_orders = EXCLUDED.total_orders,
    paid_orders = EXCLUDED.paid_orders,
    failed_orders = EXCLUDED.failed_orders,
    pending_orders = EXCLUDED.pending_orders,
    paid_revenue = EXCLUDED.paid_revenue,
    failed_revenue = EXCLUDED.failed_revenue,
    avg_days_to_purchase = EXCLUDED.avg_days_to_purchase,
    platform_breakdown = EXCLUDED.platform_breakdown,
    updated_at = now();

  GET DIAGNOSTICS v_upserted = ROW_COUNT;
  RETURN v_upserted;
END;
$$;

REVOKE ALL ON FUNCTION public.refresh_store_daily_kpis(uuid, date) FROM PUBLIC, anon, authenticated;
