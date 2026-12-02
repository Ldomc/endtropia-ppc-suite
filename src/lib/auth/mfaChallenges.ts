// Endtropia Hub — Login 2FA Challenge Lifecycle (auth.mfa_challenges + et_mfa cookie)

import { randomBytes } from "node:crypto";
import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { getMfaKey } from "@/lib/auth/mfaStore";
import {
  buildAuthCookieConfig,
  hashOpaqueToken,
  MFA_COOKIE_NAME,
} from "@/lib/auth/session";
import {
  decryptTotpSecret,
  hashRecoveryCode,
  verifyTotpCode,
} from "@/lib/auth/totp";
import { getPgPool } from "@/lib/db/pool";

const MFA_CHALLENGE_TTL_SECONDS = 5 * 60;
const MAX_CHALLENGE_ATTEMPTS = 5;

export async function createMfaChallenge(
  userId: string,
  nextPath: string,
  cookieStore: ReadonlyRequestCookies,
  headersLike: Pick<Headers, "get">
): Promise<void> {
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashOpaqueToken(rawToken);
  const expiresAt = new Date(Date.now() + MFA_CHALLENGE_TTL_SECONDS * 1000).toISOString();
  const pool = getPgPool();

  await pool.query("DELETE FROM auth.mfa_challenges WHERE user_id = $1 OR expires_at <= now()", [
    userId,
  ]);
  await pool.query(
    `
      INSERT INTO auth.mfa_challenges (user_id, token_hash, next_path, expires_at)
      VALUES ($1, $2, $3, $4)
    `,
    [userId, tokenHash, nextPath, expiresAt]
  );

  cookieStore.set(
    MFA_COOKIE_NAME,
    rawToken,
    buildAuthCookieConfig(headersLike, MFA_CHALLENGE_TTL_SECONDS)
  );
}

export async function getPendingMfaChallenge(cookieStore: ReadonlyRequestCookies): Promise<{
  userId: string;
  email: string;
  nextPath: string;
} | null> {
  const rawToken = cookieStore.get(MFA_COOKIE_NAME)?.value?.trim();
  if (!rawToken || rawToken.length < 32) return null;

  const tokenHash = hashOpaqueToken(rawToken);
  const pool = getPgPool();
  const res = await pool.query<{ user_id: string; email: string; next_path: string }>(
    `
      SELECT c.user_id, u.email, c.next_path
      FROM auth.mfa_challenges c
      JOIN auth.users u ON u.id = c.user_id
      WHERE c.token_hash = $1
        AND c.expires_at > now()
        AND c.attempts < $2
      LIMIT 1
    `,
    [tokenHash, MAX_CHALLENGE_ATTEMPTS]
  );
  const row = res.rows[0];
  if (!row) return null;
  return { userId: row.user_id, email: row.email, nextPath: row.next_path };
}

export async function consumeMfaChallenge(params: {
  rawToken: string;
  code: string;
}): Promise<
  | { ok: true; userId: string; email: string; nextPath: string }
  | { ok: false; status: number; error: string; expired?: boolean }
> {
  const tokenHash = hashOpaqueToken(params.rawToken.trim());
  const pool = getPgPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const challengeRes = await client.query<{
      id: string;
      user_id: string;
      next_path: string;
      attempts: number;
      expires_at: string;
      email: string;
    }>(
      `
        SELECT c.id, c.user_id, c.next_path, c.attempts, c.expires_at, u.email
        FROM auth.mfa_challenges c
        JOIN auth.users u ON u.id = c.user_id
        WHERE c.token_hash = $1
        FOR UPDATE OF c
      `,
      [tokenHash]
    );

    const ch = challengeRes.rows[0];
    if (!ch || new Date(ch.expires_at).getTime() <= Date.now() || ch.attempts >= MAX_CHALLENGE_ATTEMPTS) {
      if (ch) await client.query("DELETE FROM auth.mfa_challenges WHERE id = $1", [ch.id]);
      await client.query("COMMIT");
      return {
        ok: false,
        status: 401,
        expired: true,
        error: "La verificación 2FA ha caducado. Inicia sesión de nuevo.",
      };
    }

    const mfaRes = await client.query<{
      totp_secret_enc: string;
      totp_enabled: boolean;
      last_used_step: number | null;
      recovery_code_hashes: string[];
    }>(
      `
        SELECT totp_secret_enc, totp_enabled, last_used_step, recovery_code_hashes
        FROM auth.user_mfa
        WHERE user_id = $1
        FOR UPDATE
      `,
      [ch.user_id]
    );

    const mfa = mfaRes.rows[0];
    if (!mfa || !mfa.totp_enabled) {
      await client.query("DELETE FROM auth.mfa_challenges WHERE id = $1", [ch.id]);
      await client.query("COMMIT");
      return { ok: true, userId: ch.user_id, email: ch.email, nextPath: ch.next_path };
    }

    const secret = decryptTotpSecret(mfa.totp_secret_enc, getMfaKey());
    const totpCheck = verifyTotpCode(secret, params.code, { lastUsedStep: mfa.last_used_step });

    if (totpCheck.valid) {
      await client.query("UPDATE auth.user_mfa SET last_used_step = $2 WHERE user_id = $1", [
        ch.user_id,
        totpCheck.step,
      ]);
      await client.query("DELETE FROM auth.mfa_challenges WHERE id = $1", [ch.id]);
      await client.query("COMMIT");
      return { ok: true, userId: ch.user_id, email: ch.email, nextPath: ch.next_path };
    }

    const recoveryHash = hashRecoveryCode(params.code);
    const recoveryIdx = mfa.recovery_code_hashes.indexOf(recoveryHash);
    if (recoveryIdx !== -1) {
      const nextHashes = mfa.recovery_code_hashes.filter((_, idx) => idx !== recoveryIdx);
      await client.query(
        "UPDATE auth.user_mfa SET recovery_code_hashes = $2 WHERE user_id = $1",
        [ch.user_id, nextHashes]
      );
      await client.query("DELETE FROM auth.mfa_challenges WHERE id = $1", [ch.id]);
      await client.query("COMMIT");
      return { ok: true, userId: ch.user_id, email: ch.email, nextPath: ch.next_path };
    }

    const nextAttempts = ch.attempts + 1;
    if (nextAttempts >= MAX_CHALLENGE_ATTEMPTS) {
      await client.query("DELETE FROM auth.mfa_challenges WHERE id = $1", [ch.id]);
      await client.query("COMMIT");
      return {
        ok: false,
        status: 401,
        expired: true,
        error: "Demasiados códigos incorrectos. Inicia sesión de nuevo.",
      };
    }

    await client.query("UPDATE auth.mfa_challenges SET attempts = $2 WHERE id = $1", [
      ch.id,
      nextAttempts,
    ]);
    await client.query("COMMIT");
    return {
      ok: false,
      status: 400,
      error: `Código incorrecto. Te quedan ${MAX_CHALLENGE_ATTEMPTS - nextAttempts} intentos.`,
    };
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("[auth/mfaChallenges] consume error:", err instanceof Error ? err.message : err);
    return { ok: false, status: 500, error: "Error verificando el código 2FA." };
  } finally {
    client.release();
  }
}
