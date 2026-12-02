-- Endtropia Hub — TOTP 2FA (auth.user_mfa + auth.mfa_challenges + admin_list_users totp_enabled)
-- Note: Never use BEGIN/COMMIT inside migration files (managed by scripts/db-migrate.mjs).

CREATE TABLE IF NOT EXISTS auth.user_mfa (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  totp_secret_enc text NOT NULL,
  totp_enabled boolean NOT NULL DEFAULT false,
  last_used_step bigint,
  recovery_code_hashes text[] NOT NULL DEFAULT ARRAY[]::text[],
  enabled_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_auth_user_mfa_updated_at ON auth.user_mfa;
CREATE TRIGGER trg_auth_user_mfa_updated_at
  BEFORE UPDATE ON auth.user_mfa
  FOR EACH ROW EXECUTE FUNCTION system.update_updated_at();

REVOKE ALL ON auth.user_mfa FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS auth.mfa_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  next_path text NOT NULL DEFAULT '/',
  attempts integer NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '5 minutes'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_auth_mfa_challenges_expires
  ON auth.mfa_challenges (expires_at);

REVOKE ALL ON auth.mfa_challenges FROM PUBLIC, anon, authenticated;

DROP FUNCTION IF EXISTS public.admin_list_users(text, integer);

CREATE FUNCTION public.admin_list_users(
  p_search text DEFAULT NULL,
  p_limit integer DEFAULT 50
)
RETURNS TABLE (
  id uuid,
  email text,
  email_verified boolean,
  is_super_admin boolean,
  totp_enabled boolean,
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
    COALESCE(mfa.totp_enabled, false) AS totp_enabled,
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
  LEFT JOIN auth.user_mfa mfa ON mfa.user_id = u.id
  WHERE (
    p_search IS NULL
    OR btrim(p_search) = ''
    OR u.email ILIKE '%' || btrim(p_search) || '%'
  )
  ORDER BY u.created_at DESC
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 50), 1), 200);
$$;

REVOKE ALL ON FUNCTION public.admin_list_users(text, integer) FROM PUBLIC, anon, authenticated;
