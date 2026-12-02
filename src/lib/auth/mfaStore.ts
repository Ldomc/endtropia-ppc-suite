// Endtropia Hub — User TOTP MFA Enrollment, Verification & Admin Reset

import QRCode from "qrcode";
import {
  buildOtpAuthUri,
  decryptTotpSecret,
  encryptTotpSecret,
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCode,
  verifyTotpCode,
} from "@/lib/auth/totp";
import { getPgPool } from "@/lib/db/pool";
import { invalidateSessionCache } from "@/lib/stores/getAccessibleStores";

export function getMfaKey(): string {
  const key = process.env.AUTH_SESSION_SECRET?.trim();
  if (!key) {
    throw new Error("AUTH_SESSION_SECRET is required for MFA encryption.");
  }
  return key;
}

export interface UserMfaStatus {
  enabled: boolean;
  enabledAt: string | null;
  remainingRecoveryCodes: number;
}

export async function getUserMfaStatus(userId: string): Promise<UserMfaStatus> {
  const pool = getPgPool();
  const res = await pool.query<{
    totp_enabled: boolean;
    enabled_at: string | null;
    recovery_count: number;
  }>(
    `
      SELECT
        totp_enabled,
        enabled_at,
        COALESCE(array_length(recovery_code_hashes, 1), 0)::int AS recovery_count
      FROM auth.user_mfa
      WHERE user_id = $1
      LIMIT 1
    `,
    [userId]
  );
  const row = res.rows[0];
  return {
    enabled: Boolean(row?.totp_enabled),
    enabledAt: row?.enabled_at ?? null,
    remainingRecoveryCodes: Number(row?.recovery_count ?? 0),
  };
}

export async function beginTotpEnrollment(
  userId: string,
  email: string
): Promise<
  | { ok: true; secret: string; qrDataUrl: string }
  | { ok: false; error: string; status: number }
> {
  const status = await getUserMfaStatus(userId);
  if (status.enabled) {
    return { ok: false, status: 409, error: "El 2FA ya está activado en tu cuenta." };
  }

  const secret = generateTotpSecret();
  const encrypted = encryptTotpSecret(secret, getMfaKey());
  const pool = getPgPool();

  await pool.query(
    `
      INSERT INTO auth.user_mfa (user_id, totp_secret_enc, totp_enabled, last_used_step, recovery_code_hashes, enabled_at)
      VALUES ($1, $2, false, NULL, ARRAY[]::text[], NULL)
      ON CONFLICT (user_id) DO UPDATE SET
        totp_secret_enc = EXCLUDED.totp_secret_enc,
        totp_enabled = false,
        last_used_step = NULL,
        recovery_code_hashes = ARRAY[]::text[],
        enabled_at = NULL
    `,
    [userId, encrypted]
  );

  const otpAuthUri = buildOtpAuthUri({ secret, email });
  const qrDataUrl = await QRCode.toDataURL(otpAuthUri, { width: 200, margin: 2 });
  return { ok: true, secret, qrDataUrl };
}

export async function confirmTotpEnrollment(
  userId: string,
  code: string
): Promise<
  | { ok: true; recoveryCodes: string[] }
  | { ok: false; error: string; status: number }
> {
  const pool = getPgPool();
  const res = await pool.query<{ totp_secret_enc: string; totp_enabled: boolean }>(
    "SELECT totp_secret_enc, totp_enabled FROM auth.user_mfa WHERE user_id = $1 LIMIT 1",
    [userId]
  );
  const row = res.rows[0];
  if (!row || row.totp_enabled) {
    return {
      ok: false,
      status: 400,
      error: "No hay una configuración 2FA pendiente. Genera un nuevo código QR.",
    };
  }

  const secret = decryptTotpSecret(row.totp_secret_enc, getMfaKey());
  const check = verifyTotpCode(secret, code);
  if (!check.valid) {
    return {
      ok: false,
      status: 400,
      error: "El código de 6 dígitos no coincide. Revisa la hora del móvil e inténtalo de nuevo.",
    };
  }

  const recoveryCodes = generateRecoveryCodes(8);
  const hashes = recoveryCodes.map(hashRecoveryCode);

  await pool.query(
    `
      UPDATE auth.user_mfa
      SET totp_enabled = true,
          last_used_step = $2,
          recovery_code_hashes = $3,
          enabled_at = now()
      WHERE user_id = $1
    `,
    [userId, check.step, hashes]
  );

  return { ok: true, recoveryCodes };
}

export async function disableUserTotp(
  userId: string,
  code: string
): Promise<{ ok: true } | { ok: false; error: string; status: number }> {
  const pool = getPgPool();
  const res = await pool.query<{
    totp_secret_enc: string;
    totp_enabled: boolean;
    last_used_step: number | null;
    recovery_code_hashes: string[];
  }>(
    `
      SELECT totp_secret_enc, totp_enabled, last_used_step, recovery_code_hashes
      FROM auth.user_mfa
      WHERE user_id = $1
      LIMIT 1
    `,
    [userId]
  );
  const row = res.rows[0];
  if (!row || !row.totp_enabled) {
    return { ok: false, status: 400, error: "El 2FA no está activado." };
  }

  const secret = decryptTotpSecret(row.totp_secret_enc, getMfaKey());
  const totpCheck = verifyTotpCode(secret, code, { lastUsedStep: row.last_used_step });
  const recoveryMatches = row.recovery_code_hashes.includes(hashRecoveryCode(code));

  if (!totpCheck.valid && !recoveryMatches) {
    return { ok: false, status: 400, error: "Código 2FA o de recuperación incorrecto." };
  }

  await pool.query("DELETE FROM auth.user_mfa WHERE user_id = $1", [userId]);
  return { ok: true };
}

export async function regenerateUserRecoveryCodes(
  userId: string,
  code: string
): Promise<
  | { ok: true; recoveryCodes: string[] }
  | { ok: false; error: string; status: number }
> {
  const pool = getPgPool();
  const res = await pool.query<{
    totp_secret_enc: string;
    totp_enabled: boolean;
    last_used_step: number | null;
  }>(
    `
      SELECT totp_secret_enc, totp_enabled, last_used_step
      FROM auth.user_mfa
      WHERE user_id = $1
      LIMIT 1
    `,
    [userId]
  );
  const row = res.rows[0];
  if (!row || !row.totp_enabled) {
    return { ok: false, status: 400, error: "El 2FA no está activado." };
  }

  const secret = decryptTotpSecret(row.totp_secret_enc, getMfaKey());
  const check = verifyTotpCode(secret, code, { lastUsedStep: row.last_used_step });
  if (!check.valid) {
    return { ok: false, status: 400, error: "Código 2FA de 6 dígitos incorrecto." };
  }

  const recoveryCodes = generateRecoveryCodes(8);
  const hashes = recoveryCodes.map(hashRecoveryCode);
  await pool.query(
    `
      UPDATE auth.user_mfa
      SET last_used_step = $2,
          recovery_code_hashes = $3
      WHERE user_id = $1
    `,
    [userId, check.step, hashes]
  );
  return { ok: true, recoveryCodes };
}

export async function adminResetUserTotp(userId: string): Promise<void> {
  const pool = getPgPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM auth.user_mfa WHERE user_id = $1", [userId]);
    await client.query("DELETE FROM auth.mfa_challenges WHERE user_id = $1", [userId]);
    await client.query("DELETE FROM auth.sessions WHERE user_id = $1", [userId]);
    await client.query("COMMIT");
    invalidateSessionCache(userId);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
