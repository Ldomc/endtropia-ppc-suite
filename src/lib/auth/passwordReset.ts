// Endtropia Hub — One-Time Admin Password Reset Tokens (SHA-256)

import { buildResetUrl, generateInvitationToken, hashInvitationToken } from "@/lib/auth/invitations";
import { hashPassword } from "@/lib/auth/password";
import { clearAuthFailures } from "@/lib/auth/rateLimit";
import { getPgPool } from "@/lib/db/pool";
import { invalidateSessionCache } from "@/lib/stores/getAccessibleStores";

const RESET_TTL_MS = 24 * 60 * 60 * 1000;

export async function createPasswordResetRecord(params: {
  userId: string;
  createdBy: string;
  appOrigin: string;
}): Promise<{ ok: true; resetUrl: string; expiresAt: string } | { ok: false; error: string }> {
  const { token, tokenHash } = generateInvitationToken();
  const expiresAt = new Date(Date.now() + RESET_TTL_MS).toISOString();
  const pool = getPgPool();

  try {
    await pool.query(
      "DELETE FROM auth.password_resets WHERE user_id = $1 AND used_at IS NULL",
      [params.userId]
    );
    await pool.query(
      `
        INSERT INTO auth.password_resets (user_id, token_hash, created_by, expires_at)
        VALUES ($1, $2, $3, $4)
      `,
      [params.userId, tokenHash, params.createdBy, expiresAt]
    );
    return { ok: true, resetUrl: buildResetUrl(params.appOrigin, token), expiresAt };
  } catch (err) {
    console.error("[auth/passwordReset] create error:", err instanceof Error ? err.message : err);
    return { ok: false, error: "No se pudo generar el enlace de restablecimiento." };
  }
}

export async function inspectPasswordResetToken(
  token: string
): Promise<{ valid: true; email: string } | { valid: false }> {
  const clean = token.trim();
  if (clean.length < 16) return { valid: false };
  const tokenHash = hashInvitationToken(clean);
  const pool = getPgPool();

  try {
    const res = await pool.query<{ email: string }>(
      `
        SELECT u.email
        FROM auth.password_resets pr
        JOIN auth.users u ON u.id = pr.user_id
        WHERE pr.token_hash = $1
          AND pr.used_at IS NULL
          AND pr.expires_at > now()
        LIMIT 1
      `,
      [tokenHash]
    );
    const email = res.rows[0]?.email;
    return email ? { valid: true, email } : { valid: false };
  } catch {
    return { valid: false };
  }
}

export async function consumePasswordResetToken(params: {
  token: string;
  newPassword: string;
}): Promise<
  | { ok: true; userId: string; email: string }
  | { ok: false; status: number; error: string }
> {
  const tokenHash = hashInvitationToken(params.token);
  const passwordHash = hashPassword(params.newPassword);
  const pool = getPgPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const claimed = await client.query<{ user_id: string }>(
      `
        UPDATE auth.password_resets
        SET used_at = now()
        WHERE token_hash = $1
          AND used_at IS NULL
          AND expires_at > now()
        RETURNING user_id
      `,
      [tokenHash]
    );

    const userId = claimed.rows[0]?.user_id;
    if (!userId) {
      await client.query("ROLLBACK");
      return {
        ok: false,
        status: 410,
        error: "Este enlace no existe, ya fue utilizado o ha caducado.",
      };
    }

    const updated = await client.query<{ email: string }>(
      `
        UPDATE auth.users
        SET password_hash = $1, email_verified = true
        WHERE id = $2
        RETURNING email
      `,
      [passwordHash, userId]
    );

    const email = updated.rows[0]?.email;
    if (!email) {
      await client.query("ROLLBACK");
      return { ok: false, status: 404, error: "Cuenta de usuario no encontrada." };
    }

    await client.query("DELETE FROM auth.sessions WHERE user_id = $1", [userId]);
    await client.query("COMMIT");

    invalidateSessionCache(userId);
    await clearAuthFailures([`login:email:${email.toLowerCase()}`]);
    return { ok: true, userId, email };
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("[auth/passwordReset] consume error:", err instanceof Error ? err.message : err);
    return { ok: false, status: 500, error: "No se pudo restablecer la contraseña." };
  } finally {
    client.release();
  }
}
