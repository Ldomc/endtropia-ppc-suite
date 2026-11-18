import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { hashInvitationToken } from "@/lib/auth/invitations";
import { provisionOrResolveUser } from "@/lib/auth/userProvisioning";
import { createInsForgeAdminClient } from "@/lib/insforge/server";

const acceptSchema = z.object({
  token: z.string().trim().min(16),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(128),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = acceptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  const admin = createInsForgeAdminClient();
  const tokenHash = hashInvitationToken(parsed.data.token);
  const { data: invite } = await admin.database
    .from("store_invitations")
    .select("id, store_id, email, role, expires_at, accepted_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (!invite || invite.accepted_at || new Date(invite.expires_at).getTime() <= Date.now()) {
    return NextResponse.json(
      { error: "Esta invitación no existe, ya fue utilizada o ha caducado." },
      { status: 410 }
    );
  }

  const provisioned = await provisionOrResolveUser({
    email: invite.email,
    password: parsed.data.password,
  });

  if (!provisioned.ok) {
    return NextResponse.json({ error: provisioned.error }, { status: provisioned.status });
  }

  const { error: memberError } = await admin.database
    .from("store_members")
    .upsert(
      [{ store_id: invite.store_id, user_id: provisioned.userId, role: invite.role }],
      { onConflict: "store_id,user_id" }
    );

  if (memberError) {
    return NextResponse.json({ error: memberError.message }, { status: 500 });
  }

  await admin.database
    .from("store_invitations")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invite.id);

  return NextResponse.json({ ok: true, email: invite.email });
}
