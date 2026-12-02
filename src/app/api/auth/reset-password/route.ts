import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { consumePasswordResetToken } from "@/lib/auth/passwordReset";
import {
  buildAuthLimitKeys,
  checkAuthRateLimit,
  extractClientIp,
  formatRetryWaitEs,
  recordAuthFailure,
} from "@/lib/auth/rateLimit";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createSessionForUser } from "@/lib/auth/session";

const resetSchema = z.object({
  token: z.string().trim().min(16),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(128),
});

export async function POST(request: NextRequest) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const ipKeys = buildAuthLimitKeys("reset_pw", { ip: extractClientIp(request.headers) });
  const rateCheck = await checkAuthRateLimit(ipKeys);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: `Demasiados intentos. Espera ${formatRetryWaitEs(rateCheck.retryAfterSeconds)}.` },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  const result = await consumePasswordResetToken({
    token: parsed.data.token,
    newPassword: parsed.data.password,
  });

  if (!result.ok) {
    await recordAuthFailure(ipKeys, { maxAttempts: 10, windowSeconds: 900 });
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const cookieStore = await cookies();
  await createSessionForUser(result.userId, cookieStore, request.headers);

  return NextResponse.json({ ok: true, email: result.email });
}
