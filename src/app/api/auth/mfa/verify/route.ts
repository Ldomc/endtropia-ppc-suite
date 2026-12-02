import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { consumeMfaChallenge } from "@/lib/auth/mfaChallenges";
import {
  buildAuthLimitKeys,
  checkAuthRateLimit,
  extractClientIp,
  formatRetryWaitEs,
  recordAuthFailure,
} from "@/lib/auth/rateLimit";
import { sanitizeNextPath } from "@/lib/auth/redirects";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import {
  buildAuthCookieConfig,
  createSessionForUser,
  MFA_COOKIE_NAME,
} from "@/lib/auth/session";
import { invalidateSessionCache } from "@/lib/stores/getAccessibleStores";

const verifySchema = z.object({
  code: z.string().trim().min(6, "Introduce el código de 6 dígitos o un código de recuperación.").max(24),
});

export async function POST(request: NextRequest) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const ipKeys = buildAuthLimitKeys("mfa_verify", { ip: extractClientIp(request.headers) });
  const rateCheck = await checkAuthRateLimit(ipKeys);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: `Demasiados intentos. Espera ${formatRetryWaitEs(rateCheck.retryAfterSeconds)}.` },
      { status: 429 }
    );
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(MFA_COOKIE_NAME)?.value;
  if (!rawToken) {
    return NextResponse.json(
      { error: "La verificación 2FA ha caducado. Inicia sesión de nuevo.", expired: true },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Código inválido." },
      { status: 400 }
    );
  }

  const result = await consumeMfaChallenge({ rawToken, code: parsed.data.code });
  if (!result.ok) {
    await recordAuthFailure(ipKeys, { maxAttempts: 10, windowSeconds: 900 });
    if (result.expired) {
      cookieStore.set(MFA_COOKIE_NAME, "", buildAuthCookieConfig(request.headers, 0));
    }
    return NextResponse.json(
      { error: result.error, expired: Boolean(result.expired) },
      { status: result.status }
    );
  }

  cookieStore.set(MFA_COOKIE_NAME, "", buildAuthCookieConfig(request.headers, 0));
  await createSessionForUser(result.userId, cookieStore, request.headers);
  invalidateSessionCache(result.userId);

  return NextResponse.json({ ok: true, nextPath: sanitizeNextPath(result.nextPath) });
}
