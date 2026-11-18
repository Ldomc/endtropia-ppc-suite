-- Security Hardening Migration (Audit Run 1: SEC-05, SEC-06, SEC-08, SEC-13)
-- Note: Never use BEGIN/COMMIT inside InsForge migration files.

-- 1. SEC-05: Prevent store admin from deactivating a tenant via PostgREST (remove `active` from authenticated UPDATE grant)
REVOKE UPDATE ON public.stores FROM authenticated;
GRANT UPDATE (name, domain, currency) ON public.stores TO authenticated;

-- 2. SEC-06: Enforce atomic >= 1 owner invariant at database level on public.store_members
CREATE OR REPLACE FUNCTION public.prevent_last_owner_removal()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_remaining integer;
BEGIN
  IF OLD.role = 'owner' AND (TG_OP = 'DELETE' OR NEW.role <> 'owner') THEN
    -- Lock parent store row to serialize concurrent owner changes; allow cascade delete if parent store is gone
    PERFORM 1 FROM public.stores WHERE id = OLD.store_id FOR UPDATE;
    IF NOT FOUND THEN
      RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
    END IF;

    SELECT COUNT(*) INTO v_remaining
    FROM public.store_members
    WHERE store_id = OLD.store_id
      AND role = 'owner'
      AND id <> OLD.id;

    IF v_remaining < 1 THEN
      RAISE EXCEPTION 'Cannot remove or demote the last owner of a store'
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$;

DROP TRIGGER IF EXISTS trg_store_members_protect_last_owner ON public.store_members;
CREATE TRIGGER trg_store_members_protect_last_owner
  BEFORE UPDATE OR DELETE ON public.store_members
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_last_owner_removal();

-- 3. SEC-06: Atomic single-use invitation claim (eliminates TOCTOU race)
CREATE OR REPLACE FUNCTION public.claim_store_invitation(p_token_hash text)
RETURNS TABLE (
  id uuid,
  store_id uuid,
  email text,
  role text,
  expires_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  UPDATE public.store_invitations
  SET accepted_at = now()
  WHERE token_hash = p_token_hash
    AND accepted_at IS NULL
    AND expires_at > now()
  RETURNING id, store_id, email, role, expires_at;
$$;

REVOKE ALL ON FUNCTION public.claim_store_invitation(text) FROM PUBLIC, anon, authenticated;

-- 4. SEC-08: Parameterized RLS-safe forensic candidate lookup (eliminates PostgREST .or() ILIKE injection)
CREATE OR REPLACE FUNCTION public.find_order_forensic_candidates(
  p_store_id uuid,
  p_ip text DEFAULT NULL,
  p_email text DEFAULT NULL,
  p_phone_suffix text DEFAULT NULL,
  p_dni_clean text DEFAULT NULL
)
RETURNS SETOF public.orders
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT o.*
  FROM public.orders o
  WHERE o.store_id = p_store_id
    AND public.has_store_role(p_store_id, ARRAY['owner', 'admin', 'viewer'])
    AND (
      (p_ip IS NOT NULL AND o.customer_ip = p_ip)
      OR (p_email IS NOT NULL AND lower(o.customer_email) = lower(p_email))
      OR (
        p_phone_suffix IS NOT NULL
        AND length(p_phone_suffix) >= 9
        AND right(regexp_replace(COALESCE(o.customer_phone, ''), '\D', '', 'g'), 9) = p_phone_suffix
      )
      OR (
        p_dni_clean IS NOT NULL
        AND length(p_dni_clean) >= 6
        AND regexp_replace(upper(COALESCE(o.customer_dni, '')), '[^A-Z0-9]', '', 'g') = p_dni_clean
      )
    )
  ORDER BY o.ordered_at DESC
  LIMIT 100;
$$;

REVOKE ALL ON FUNCTION public.find_order_forensic_candidates(uuid, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.find_order_forensic_candidates(uuid, text, text, text, text) TO authenticated;

-- 5. SEC-13: Hardened upsert_orders_batch (status regression guard, revenue null preservation, no 'Directo' attribution clobber)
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
  v_is_insert boolean;
  v_incoming_status text;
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
    v_is_insert := COALESCE(rec.event, '') = 'conversion_insert';
    v_incoming_status := NULLIF(lower(trim(rec.status)), '');

    INSERT INTO public.orders (
      store_id, woo_order_id, woo_customer_id, revenue, currency, status,
      first_platform, first_detail, last_platform, last_detail,
      landing_page, device_type, utm_source, utm_medium, utm_campaign,
      utm_content, utm_term, click_id, click_id_type, first_touch_at,
      days_to_purchase, payment_method, payment_method_title,
      customer_name, customer_email, customer_phone, customer_dni,
      customer_address, customer_city, customer_postcode, customer_ip, ordered_at
    ) VALUES (
      p_store_id,
      rec.woo_order_id,
      rec.woo_customer_id,
      COALESCE(rec.revenue, 0),
      COALESCE(NULLIF(upper(trim(rec.currency)), ''), 'EUR'),
      COALESCE(v_incoming_status, 'pending'),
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
      revenue = CASE
        WHEN rec.revenue IS NULL THEN public.orders.revenue
        ELSE EXCLUDED.revenue
      END,
      currency = COALESCE(NULLIF(EXCLUDED.currency, ''), public.orders.currency),
      status = CASE
        WHEN v_incoming_status IS NULL THEN public.orders.status
        WHEN v_is_insert AND v_incoming_status IN ('pending', 'on-hold', 'checkout-draft')
          AND public.orders.status IN ('processing', 'completed', 'failed', 'cancelled', 'refunded')
          THEN public.orders.status
        ELSE v_incoming_status
      END,
      first_platform = CASE
        WHEN v_is_update THEN public.orders.first_platform
        WHEN NULLIF(trim(rec.first_platform), '') IS NULL THEN public.orders.first_platform
        WHEN lower(trim(rec.first_platform)) = 'directo' AND lower(public.orders.first_platform) <> 'directo'
          THEN public.orders.first_platform
        ELSE EXCLUDED.first_platform
      END,
      first_detail = CASE
        WHEN v_is_update THEN public.orders.first_detail
        ELSE COALESCE(EXCLUDED.first_detail, public.orders.first_detail)
      END,
      last_platform = CASE
        WHEN v_is_update THEN public.orders.last_platform
        WHEN NULLIF(trim(rec.last_platform), '') IS NULL THEN public.orders.last_platform
        WHEN lower(trim(rec.last_platform)) = 'directo' AND lower(public.orders.last_platform) <> 'directo'
          THEN public.orders.last_platform
        ELSE EXCLUDED.last_platform
      END,
      last_detail = CASE
        WHEN v_is_update THEN public.orders.last_detail
        ELSE COALESCE(EXCLUDED.last_detail, public.orders.last_detail)
      END,
      landing_page = CASE WHEN v_is_update THEN public.orders.landing_page ELSE COALESCE(EXCLUDED.landing_page, public.orders.landing_page) END,
      device_type = CASE WHEN v_is_update THEN public.orders.device_type ELSE COALESCE(EXCLUDED.device_type, public.orders.device_type) END,
      utm_source = CASE WHEN v_is_update THEN public.orders.utm_source ELSE COALESCE(EXCLUDED.utm_source, public.orders.utm_source) END,
      utm_medium = CASE WHEN v_is_update THEN public.orders.utm_medium ELSE COALESCE(EXCLUDED.utm_medium, public.orders.utm_medium) END,
      utm_campaign = CASE WHEN v_is_update THEN public.orders.utm_campaign ELSE COALESCE(EXCLUDED.utm_campaign, public.orders.utm_campaign) END,
      utm_content = CASE WHEN v_is_update THEN public.orders.utm_content ELSE COALESCE(EXCLUDED.utm_content, public.orders.utm_content) END,
      utm_term = CASE WHEN v_is_update THEN public.orders.utm_term ELSE COALESCE(EXCLUDED.utm_term, public.orders.utm_term) END,
      click_id = CASE WHEN v_is_update THEN public.orders.click_id ELSE COALESCE(EXCLUDED.click_id, public.orders.click_id) END,
      click_id_type = CASE WHEN v_is_update THEN public.orders.click_id_type ELSE COALESCE(EXCLUDED.click_id_type, public.orders.click_id_type) END,
      first_touch_at = CASE WHEN v_is_update THEN public.orders.first_touch_at ELSE COALESCE(EXCLUDED.first_touch_at, public.orders.first_touch_at) END,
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
