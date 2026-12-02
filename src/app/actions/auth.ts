"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createMfaChallenge } from "@/lib/auth/mfaChallenges";
import { verifyPassword } from "@/lib/auth/password";
import {
  buildAuthLimitKeys,
  checkAuthRateLimit,
  clearAuthFailures,
  extractClientIp,
  formatRetryWaitEs,
  recordAuthFailure,
} from "@/lib/auth/rateLimit";
import { sanitizeNextPath } from "@/lib/auth/redirects";
import {
  createSessionForUser,
  getCurrentSessionUser,
  revokeCurrentSession,
} from "@/lib/auth/session";
import { getPgPool } from "@/lib/db/pool";
import { invalidateSessionCache } from "@/lib/stores/getAccessibleStores";

const signInSchema = z.object({
  email: z.string().trim().email("Introduce un correo electrónico válido."),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres."),
  next: z.string().optional(),
});

export interface AuthFormState {
  error: string | null;
}

export async function signInAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Credenciales inválidas." };
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const [cookieStore, reqHeaders] = await Promise.all([cookies(), headers()]);
  const clientIp = extractClientIp(reqHeaders);
  const limitKeys = buildAuthLimitKeys("login", { email: normalizedEmail, ip: clientIp });

  const limitCheck = await checkAuthRateLimit(limitKeys);
  if (!limitCheck.allowed) {
    return {
      error: `Demasiados intentos fallidos. Espera ${formatRetryWaitEs(
        limitCheck.retryAfterSeconds
      )} antes de volver a intentarlo.`,
    };
  }

  const pool = getPgPool();
  const res = await pool.query<{
    id: string;
    password_hash: string;
    email_verified: boolean;
    totp_enabled: boolean;
  }>(
    `
      SELECT u.id, u.password_hash, u.email_verified, COALESCE(m.totp_enabled, false) AS totp_enabled
      FROM auth.users u
      LEFT JOIN auth.user_mfa m ON m.user_id = u.id
      WHERE lower(u.email) = $1
      LIMIT 1
    `,
    [normalizedEmail]
  );

  const user = res.rows[0];
  if (!user || !user.email_verified || !verifyPassword(parsed.data.password, user.password_hash)) {
    const lockedFor = await recordAuthFailure(limitKeys, { maxAttempts: 5, windowSeconds: 900 });
    if (lockedFor > 0) {
      return {
        error: `Demasiados intentos fallidos. Cuenta bloqueada temporalmente durante ${formatRetryWaitEs(
          lockedFor
        )}.`,
      };
    }
    return {
      error: "Correo o contraseña incorrectos, o cuenta pendiente de verificación.",
    };
  }

  await clearAuthFailures([`login:email:${normalizedEmail}`]);
  const safeNext = sanitizeNextPath(parsed.data.next);

  if (user.totp_enabled) {
    await createMfaChallenge(user.id, safeNext, cookieStore, reqHeaders);
    redirect("/login/verify");
  }

  await createSessionForUser(user.id, cookieStore, reqHeaders);
  invalidateSessionCache(user.id);
  redirect(safeNext);
}

export async function signOutAction(): Promise<void> {
  const [cookieStore, reqHeaders] = await Promise.all([cookies(), headers()]);
  const currentUser = await getCurrentSessionUser(cookieStore);
  await revokeCurrentSession(cookieStore, reqHeaders);
  if (currentUser?.id) {
    invalidateSessionCache(currentUser.id);
  }
  redirect("/login");
}

export async function signOutToLoginAction(formData: FormData): Promise<void> {
  const rawNext = typeof formData.get("next") === "string" ? String(formData.get("next")) : "/";
  const safeNext = sanitizeNextPath(rawNext);
  const [cookieStore, reqHeaders] = await Promise.all([cookies(), headers()]);
  const currentUser = await getCurrentSessionUser(cookieStore);
  await revokeCurrentSession(cookieStore, reqHeaders);
  if (currentUser?.id) {
    invalidateSessionCache(currentUser.id);
  }
  redirect(`/login?next=${encodeURIComponent(safeNext)}`);
}
