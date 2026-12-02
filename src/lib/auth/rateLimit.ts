// Endtropia Hub — PostgreSQL-backed Auth Brute-Force Protection
// Enforces progressive temporary lockouts before scrypt execution

import { getPgPool } from "@/lib/db/pool";
import { computeLockoutSeconds } from "@/lib/auth/rateLimitCore";

export {
  buildAuthLimitKeys,
  computeLockoutSeconds,
  extractClientIp,
  formatRetryWaitEs,
} from "@/lib/auth/rateLimitCore";

const DEFAULT_WINDOW_SECONDS = 15 * 60;
const DEFAULT_MAX_ATTEMPTS = 5;

export async function checkAuthRateLimit(
  keys: string[]
): Promise<{ allowed: true } | { allowed: false; retryAfterSeconds: number }> {
  if (keys.length === 0) return { allowed: true };
  try {
    const pool = getPgPool();
    const res = await pool.query<{ seconds_left: number }>(
      `
        SELECT CEIL(EXTRACT(EPOCH FROM (MAX(locked_until) - now())))::int AS seconds_left
        FROM auth.rate_limits
        WHERE key = ANY($1::text[])
          AND locked_until > now()
      `,
      [keys]
    );
    const secondsLeft = Number(res.rows[0]?.seconds_left ?? 0);
    if (secondsLeft > 0) {
      return { allowed: false, retryAfterSeconds: secondsLeft };
    }
    return { allowed: true };
  } catch (err) {
    console.error("[auth/rateLimit] check error:", err instanceof Error ? err.message : err);
    return { allowed: true };
  }
}

export async function recordAuthFailure(
  keys: string[],
  opts?: { windowSeconds?: number; maxAttempts?: number }
): Promise<number> {
  if (keys.length === 0) return 0;
  const windowSeconds = opts?.windowSeconds ?? DEFAULT_WINDOW_SECONDS;
  const maxAttempts = opts?.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;

  try {
    const pool = getPgPool();
    const res = await pool.query<{ key: string; attempts: number }>(
      `
        INSERT INTO auth.rate_limits (key, attempts, window_started_at, locked_until)
        SELECT k, 1, now(), NULL
        FROM unnest($1::text[]) AS k
        ON CONFLICT (key) DO UPDATE SET
          attempts = CASE
            WHEN auth.rate_limits.window_started_at < now() - ($2 * interval '1 second') THEN 1
            ELSE auth.rate_limits.attempts + 1
          END,
          window_started_at = CASE
            WHEN auth.rate_limits.window_started_at < now() - ($2 * interval '1 second') THEN now()
            ELSE auth.rate_limits.window_started_at
          END,
          locked_until = NULL
        RETURNING key, attempts
      `,
      [keys, windowSeconds]
    );

    let maxLockSeconds = 0;
    for (const row of res.rows) {
      const lockSec = computeLockoutSeconds(Number(row.attempts), maxAttempts);
      if (lockSec > 0) {
        maxLockSeconds = Math.max(maxLockSeconds, lockSec);
        await pool.query(
          `
            UPDATE auth.rate_limits
            SET locked_until = now() + ($2 * interval '1 second')
            WHERE key = $1
          `,
          [row.key, lockSec]
        );
      }
    }
    return maxLockSeconds;
  } catch (err) {
    console.error("[auth/rateLimit] record error:", err instanceof Error ? err.message : err);
    return 0;
  }
}

export async function clearAuthFailures(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  try {
    const pool = getPgPool();
    await pool.query("DELETE FROM auth.rate_limits WHERE key = ANY($1::text[])", [keys]);
  } catch {
    // non-fatal
  }
}
