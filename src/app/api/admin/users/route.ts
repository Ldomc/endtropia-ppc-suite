import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { adminResetUserTotp } from "@/lib/auth/mfaStore";
import { createPasswordResetRecord } from "@/lib/auth/passwordReset";
import {
  assertSameOriginMutation,
  getTrustedAppOrigin,
} from "@/lib/auth/requestGuards";
import { getPgPool } from "@/lib/db/pool";
import { requireSuperAdmin } from "@/lib/stores/adminAuth";
import { invalidateSessionCache } from "@/lib/stores/getAccessibleStores";

const resetRequestSchema = z.object({
  user_id: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = resetRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Identificador de usuario inválido." }, { status: 400 });
  }

  const pool = getPgPool();
  const userRes = await pool.query<{ id: string; email: string }>(
    "SELECT id, email FROM auth.users WHERE id = $1 LIMIT 1",
    [parsed.data.user_id]
  );
  const targetUser = userRes.rows[0];
  if (!targetUser) {
    return NextResponse.json({ error: "Usuario no encontrado." }, { status: 404 });
  }

  const created = await createPasswordResetRecord({
    userId: targetUser.id,
    createdBy: auth.userId,
    appOrigin: getTrustedAppOrigin(request),
  });

  if (!created.ok) {
    return NextResponse.json({ error: created.error }, { status: 500 });
  }

  return NextResponse.json(
    {
      ok: true,
      email: targetUser.email,
      resetUrl: created.resetUrl,
      expiresAt: created.expiresAt,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = resetRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Identificador de usuario inválido." }, { status: 400 });
  }

  await adminResetUserTotp(parsed.data.user_id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const csrf = assertSameOriginMutation(request, false);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const userId = request.nextUrl.searchParams.get("user_id");
  if (!userId || !z.string().uuid().safeParse(userId).success) {
    return NextResponse.json({ error: "Valid user_id required." }, { status: 400 });
  }

  if (userId === auth.userId) {
    return NextResponse.json(
      { error: "No puedes eliminar tu propia cuenta de Super Admin." },
      { status: 400 }
    );
  }

  const pool = getPgPool();
  const adminCheck = await pool.query<{ user_id: string }>(
    "SELECT user_id FROM public.platform_admins WHERE user_id = $1 LIMIT 1",
    [userId]
  );
  if (adminCheck.rows.length > 0) {
    return NextResponse.json(
      { error: "No se puede eliminar la cuenta de otro Super Admin." },
      { status: 403 }
    );
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const delRes = await client.query<{ email: string }>(
      "DELETE FROM auth.users WHERE id = $1 RETURNING email",
      [userId]
    );
    const deletedEmail = delRes.rows[0]?.email;
    if (!deletedEmail) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Usuario no encontrado." }, { status: 404 });
    }
    await client.query("COMMIT");
    invalidateSessionCache(userId);
    return NextResponse.json({ ok: true, email: deletedEmail });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    const msg = err instanceof Error ? err.message : String(err);
    const isLastOwner = msg.toLowerCase().includes("last owner");
    if (!isLastOwner) console.error("[admin/users] DELETE error:", msg);
    return NextResponse.json(
      {
        error: isLastOwner
          ? "Este usuario es el último propietario de una tienda. Asigna otro owner antes de eliminar su cuenta."
          : "No se pudo eliminar la cuenta de usuario.",
      },
      { status: isLastOwner ? 400 : 500 }
    );
  } finally {
    client.release();
  }
}
