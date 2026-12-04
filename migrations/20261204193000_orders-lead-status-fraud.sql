-- Endtropia Hub — Allow 'fraud' in public.orders.lead_status (CRM & Antifraude)
-- Idempotent migration (no BEGIN/COMMIT; managed by scripts/db-migrate.mjs)

DO $$
DECLARE
  con_name text;
BEGIN
  FOR con_name IN
    SELECT c.conname
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'orders'
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ILIKE '%lead_status%'
  LOOP
    EXECUTE format('ALTER TABLE public.orders DROP CONSTRAINT %I', con_name);
  END LOOP;
END $$;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_lead_status_check
  CHECK (lead_status IN ('pending', 'contacted', 'recovered', 'discarded', 'fraud'));
