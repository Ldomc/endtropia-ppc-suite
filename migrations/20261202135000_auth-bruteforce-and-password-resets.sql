-- Endtropia Hub — Auth Brute-Force Rate Limits & One-Time Admin Password Resets
-- Note: Never use BEGIN/COMMIT inside migration files (managed by scripts/db-migrate.mjs).

CREATE TABLE IF NOT EXISTS auth.rate_limits (
  key text PRIMARY KEY,
  attempts integer NOT NULL DEFAULT 0,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz
);

CREATE INDEX IF NOT EXISTS idx_auth_rate_limits_locked_until
  ON auth.rate_limits (locked_until);

REVOKE ALL ON auth.rate_limits FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS auth.password_resets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours'),
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_auth_password_resets_user
  ON auth.password_resets (user_id, used_at);

REVOKE ALL ON auth.password_resets FROM PUBLIC, anon, authenticated;
