-- Endtropia Hub — Fase 3 Onboarding RPCs (Server-only, invoked after session & ACL checks)
-- 1) Atomic store + owner membership + store_integrations creation
-- 2) Member email lookup / resolution for owner/admin member management

CREATE OR REPLACE FUNCTION public.create_store_with_owner(
  p_owner_user_id uuid,
  p_slug text,
  p_name text,
  p_domain text DEFAULT NULL,
  p_currency text DEFAULT 'EUR',
  p_woo_base_url text DEFAULT NULL,
  p_woo_feed_secret text DEFAULT NULL,
  p_webhook_secret text DEFAULT NULL,
  p_telegram_chat_id text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  slug text,
  name text,
  domain text,
  currency text,
  platform text,
  active boolean,
  created_at timestamptz
)
LANGUAGE plpgsql
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_store_id uuid;
  v_webhook_secret text;
  v_feed_secret text;
BEGIN
  v_webhook_secret := COALESCE(NULLIF(trim(p_webhook_secret), ''), encode(gen_random_bytes(24), 'hex'));
  v_feed_secret := COALESCE(NULLIF(trim(p_woo_feed_secret), ''), encode(gen_random_bytes(16), 'hex'));

  INSERT INTO public.stores (slug, name, domain, currency, platform, active)
  VALUES (
    lower(trim(p_slug)),
    trim(p_name),
    NULLIF(trim(p_domain), ''),
    upper(COALESCE(NULLIF(trim(p_currency), ''), 'EUR')),
    'woocommerce',
    true
  )
  RETURNING public.stores.id INTO v_store_id;

  INSERT INTO public.store_members (store_id, user_id, role)
  VALUES (v_store_id, p_owner_user_id, 'owner');

  INSERT INTO public.store_integrations (
    store_id,
    woo_base_url,
    woo_feed_secret,
    webhook_secret,
    telegram_chat_id
  ) VALUES (
    v_store_id,
    NULLIF(trim(p_woo_base_url), ''),
    v_feed_secret,
    v_webhook_secret,
    NULLIF(trim(p_telegram_chat_id), '')
  );

  RETURN QUERY
  SELECT
    s.id,
    s.slug,
    s.name,
    s.domain,
    s.currency,
    s.platform,
    s.active,
    s.created_at
  FROM public.stores s
  WHERE s.id = v_store_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_store_with_owner(uuid, text, text, text, text, text, text, text, text)
  FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_store_members_with_email(p_store_id uuid)
RETURNS TABLE (
  id uuid,
  store_id uuid,
  user_id uuid,
  email text,
  role text,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT
    sm.id,
    sm.store_id,
    sm.user_id,
    COALESCE(u.email::text, '') AS email,
    sm.role,
    sm.created_at
  FROM public.store_members sm
  LEFT JOIN auth.users u ON u.id = sm.user_id
  WHERE sm.store_id = p_store_id
  ORDER BY
    CASE sm.role WHEN 'owner' THEN 1 WHEN 'admin' THEN 2 ELSE 3 END,
    sm.created_at ASC;
$$;

REVOKE ALL ON FUNCTION public.get_store_members_with_email(uuid)
  FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.resolve_user_id_by_email(p_email text)
RETURNS uuid
LANGUAGE sql
STABLE
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT u.id
  FROM auth.users u
  WHERE lower(u.email::text) = lower(trim(p_email))
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.resolve_user_id_by_email(text)
  FROM PUBLIC, anon, authenticated;
