// Endtropia Hub — Native PostgreSQL SSR Session Management
// Stores opaque SHA-256 session tokens in auth.sessions with httpOnly cookies

import { createHash, createHmac, randomBytes } from "node:crypto";
import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { cookies } from "next/headers";
import { isHttpsRequest } from "@/lib/auth/cookieSecurity";
import { getPgPool } from "@/lib/db/pool";

export const SESSION_COOKIE_NAME = "et_session";
export const MFA_COOKIE_NAME = "et_mfa";
const SESSION_TTL_SECONDS = 14 * 24 * 60 * 60;

export interface SessionUser {
  id: string;
  email: string;
  profile: { name: string | null };
}

export function hashOpaqueToken(rawToken: string): string {
  const pepper = process.env.AUTH_SESSION_SECRET?.trim() || "";
  return pepper
    ? createHmac("sha256", pepper).update(rawToken, "utf8").digest("hex")
    : createHash("sha256").update(rawToken, "utf8").digest("hex");
}

export function buildAuthCookieConfig(headersLike: Pick<Headers, "get">, maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: isHttpsRequest(headersLike),
    maxAge,
  };
}

export async function createSessionForUser(
  userId: string,
  cookieStore: ReadonlyRequestCookies,
  headersLike: Pick<Headers, "get">
): Promise<void> {
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashOpaqueToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();

  const pool = getPgPool();
  await pool.query(
    "INSERT INTO auth.sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)",
    [userId, tokenHash, expiresAt]
  );

  cookieStore.set(
    SESSION_COOKIE_NAME,
    rawToken,
    buildAuthCookieConfig(headersLike, SESSION_TTL_SECONDS)
  );
}

export async function getCurrentSessionUser(
  providedCookies?: ReadonlyRequestCookies
): Promise<SessionUser | null> {
  const store = providedCookies ?? (await cookies());
  const rawToken = store.get(SESSION_COOKIE_NAME)?.value?.trim();
  if (!rawToken || rawToken.length < 32) return null;

  const tokenHash = hashOpaqueToken(rawToken);
  const pool = getPgPool();

  try {
    const res = await pool.query<{ id: string; email: string; name: string | null }>(
      `
        SELECT u.id, u.email, u.name
        FROM auth.sessions s
        JOIN auth.users u ON u.id = s.user_id
        WHERE s.token_hash = $1
          AND s.expires_at > now()
          AND u.email_verified = true
        LIMIT 1
      `,
      [tokenHash]
    );
    const row = res.rows[0];
    if (!row) return null;
    return { id: row.id, email: row.email, profile: { name: row.name } };
  } catch (err) {
    console.error("[auth/session] lookup error:", err instanceof Error ? err.message : err);
    return null;
  }
}

export async function revokeCurrentSession(
  cookieStore: ReadonlyRequestCookies,
  headersLike: Pick<Headers, "get">
): Promise<void> {
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value?.trim();
  if (rawToken) {
    const pool = getPgPool();
    await pool
      .query("DELETE FROM auth.sessions WHERE token_hash = $1", [hashOpaqueToken(rawToken)])
      .catch(() => {});
  }
  cookieStore.set(SESSION_COOKIE_NAME, "", buildAuthCookieConfig(headersLike, 0));
}

export async function refreshCurrentSession(
  rawToken: string | undefined,
  headersLike: Pick<Headers, "get">
): Promise<{ ok: boolean; cookieValue?: string; maxAge?: number; secure: boolean }> {
  const secure = isHttpsRequest(headersLike);
  if (!rawToken || rawToken.trim().length < 32) {
    return { ok: false, secure };
  }

  const tokenHash = hashOpaqueToken(rawToken.trim());
  const nextExpiry = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
  const pool = getPgPool();

  const res = await pool.query<{ id: string }>(
    `
      UPDATE auth.sessions
      SET expires_at = $2
      WHERE token_hash = $1 AND expires_at > now()
      RETURNING id
    `,
    [tokenHash, nextExpiry]
  );

  if (res.rows.length === 0) {
    return { ok: false, secure };
  }
  return { ok: true, cookieValue: rawToken.trim(), maxAge: SESSION_TTL_SECONDS, secure };
}
