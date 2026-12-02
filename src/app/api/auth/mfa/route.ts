import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  beginTotpEnrollment,
  confirmTotpEnrollment,
  disableUserTotp,
  getUserMfaStatus,
  regenerateUserRecoveryCodes,
} from "@/lib/auth/mfaStore";
import { verifyPassword } from "@/lib/auth/password";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { getPgPool } from "@/lib/db/pool";

const mfaActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("enroll") }),
  z.object({
    action: z.literal("confirm"),
    code: z.string().trim().min(6).max(8),
  }),
  z.object({
    action: z.literal("regenerate"),
    password: z.string().min(1, "Introduce tu contraseña actual."),
    code: z.string().trim().min(6).max(8),
  }),
  z.object({
    action: z.literal("disable"),
    password: z.string().min(1, "Introduce tu contraseña actual."),
    code: z.string().trim().min(6).max(24),
  }),
]);

async function verifyCurrentUserPassword(userId: string, password: string): Promise<boolean> {
  const pool = getPgPool();
  const res = await pool.query<{ password_hash: string }>(
    "SELECT password_hash FROM auth.users WHERE id = $1 LIMIT 1",
    [userId]
  );
  const hash = res.rows[0]?.password_hash;
  return Boolean(hash && verifyPassword(password, hash));
}

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const status = await getUserMfaStatus(user.id);
  return NextResponse.json(status, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = mfaActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.action === "enroll") {
    const res = await beginTotpEnrollment(user.id, user.email);
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status });
    return NextResponse.json(
      { ok: true, secret: res.secret, qrDataUrl: res.qrDataUrl },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  if (data.action === "confirm") {
    const res = await confirmTotpEnrollment(user.id, data.code);
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status });
    return NextResponse.json(
      { ok: true, recoveryCodes: res.recoveryCodes },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const passwordValid = await verifyCurrentUserPassword(user.id, data.password);
  if (!passwordValid) {
    return NextResponse.json({ error: "Contraseña actual incorrecta." }, { status: 401 });
  }

  if (data.action === "regenerate") {
    const res = await regenerateUserRecoveryCodes(user.id, data.code);
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status });
    return NextResponse.json(
      { ok: true, recoveryCodes: res.recoveryCodes },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = await disableUserTotp(user.id, data.code);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status });
  return NextResponse.json({ ok: true });
}
