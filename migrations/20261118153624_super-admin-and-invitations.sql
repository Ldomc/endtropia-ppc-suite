-- Fase 3B: Super Admin (platform_admins), Store Invitations & Admin RPCs
-- Note: Never use BEGIN/COMMIT inside InsForge migration files.

CREATE TABLE IF NOT EXISTS public.platform_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.platform_admins FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.platform_admins TO authenticated;

DROP POLICY IF EXISTS platform_admins_select_own ON public.platform_admins;
CREATE POLICY platform_admins_select_own
  ON public.platform_admins
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE TABLE IF NOT EXISTS public.store_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('owner', 'admin', 'viewer')),
  token_hash text NOT NULL UNIQUE,
  invited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.store_invitations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.store_invitations FROM PUBLIC, anon, authenticated;

CREATE INDEX IF NOT EXISTS idx_store_invitations_store_pending
  ON public.store_invitations (store_id, accepted_at, expires_at);

CREATE INDEX IF NOT EXISTS idx_store_invitations_email_lower
  ON public.store_invitations (lower(email));

DROP TRIGGER IF EXISTS trg_store_invitations_immutable_store_id ON public.store_invitations;
CREATE TRIGGER trg_store_invitations_immutable_store_id
  BEFORE UPDATE ON public.store_invitations
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_store_id_change();

CREATE OR REPLACE FUNCTION public.verify_user_email_by_id(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, pg_temp
AS $$
BEGIN
  UPDATE auth.users
  SET email_verified = true
  WHERE id = p_user_id;
  RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION public.verify_user_email_by_id(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_list_stores(
  p_search text DEFAULT NULL,
  p_limit integer DEFAULT 50
)
RETURNS TABLE (
  id uuid,
  slug text,
  name text,
  domain text,
  currency text,
  active boolean,
  created_at timestamptz,
  members_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT
    s.id,
    s.slug,
    s.name,
    s.domain,
    s.currency,
    s.active,
    s.created_at,
    COUNT(sm.id) AS members_count
  FROM public.stores s
  LEFT JOIN public.store_members sm ON sm.store_id = s.id
  WHERE (
    p_search IS NULL
    OR btrim(p_search) = ''
    OR s.name ILIKE '%' || btrim(p_search) || '%'
    OR s.slug ILIKE '%' || btrim(p_search) || '%'
    OR COALESCE(s.domain, '') ILIKE '%' || btrim(p_search) || '%'
  )
  GROUP BY s.id
  ORDER BY s.created_at DESC
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 50), 1), 200);
$$;

REVOKE ALL ON FUNCTION public.admin_list_stores(text, integer) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_list_users(
  p_search text DEFAULT NULL,
  p_limit integer DEFAULT 50
)
RETURNS TABLE (
  id uuid,
  email text,
  email_verified boolean,
  is_super_admin boolean,
  created_at timestamptz,
  memberships jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, pg_temp
AS $$
  SELECT
    u.id,
    u.email::text,
    COALESCE(u.email_verified, false) AS email_verified,
    (pa.user_id IS NOT NULL) AS is_super_admin,
    u.created_at,
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'member_id', sm.id,
            'store_id', s.id,
            'store_slug', s.slug,
            'store_name', s.name,
            'role', sm.role
          )
          ORDER BY s.name ASC
        )
        FROM public.store_members sm
        JOIN public.stores s ON s.id = sm.store_id
        WHERE sm.user_id = u.id
      ),
      '[]'::jsonb
    ) AS memberships
  FROM auth.users u
  LEFT JOIN public.platform_admins pa ON pa.user_id = u.id
  WHERE (
    p_search IS NULL
    OR btrim(p_search) = ''
    OR u.email ILIKE '%' || btrim(p_search) || '%'
  )
  ORDER BY u.created_at DESC
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 50), 1), 200);
$$;

REVOKE ALL ON FUNCTION public.admin_list_users(text, integer) FROM PUBLIC, anon, authenticated;
