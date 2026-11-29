-- Bloque 1: RPC claim_system_jobs (FOR UPDATE SKIP LOCKED) + recuperación de jobs huérfanos

CREATE INDEX IF NOT EXISTS idx_system_jobs_processing_stale
  ON public.system_jobs (updated_at)
  WHERE status = 'processing';

CREATE OR REPLACE FUNCTION public.claim_system_jobs(
  p_limit integer DEFAULT 10,
  p_stale_minutes integer DEFAULT 15
)
RETURNS SETOF public.system_jobs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_limit integer := LEAST(GREATEST(COALESCE(p_limit, 10), 1), 50);
  v_stale interval := make_interval(mins => GREATEST(COALESCE(p_stale_minutes, 15), 1));
BEGIN
  -- 1. Recuperar jobs huérfanos bloqueados en 'processing'
  UPDATE public.system_jobs
  SET
    status = CASE WHEN attempts < max_attempts THEN 'pending' ELSE 'failed' END,
    last_error = COALESCE(last_error, 'Recovered stale processing job'),
    run_at = CASE WHEN attempts < max_attempts THEN now() ELSE run_at END
  WHERE status = 'processing'
    AND updated_at < (now() - v_stale);

  -- 2. Reclamar lote atómico sin contención entre workers concurrentes
  RETURN QUERY
  WITH picked AS (
    SELECT id
    FROM public.system_jobs
    WHERE status = 'pending'
      AND run_at <= now()
    ORDER BY run_at ASC, created_at ASC
    LIMIT v_limit
    FOR UPDATE SKIP LOCKED
  )
  UPDATE public.system_jobs j
  SET
    status = 'processing',
    attempts = j.attempts + 1
  FROM picked
  WHERE j.id = picked.id
  RETURNING j.*;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_system_jobs(integer, integer) FROM PUBLIC, anon, authenticated;
