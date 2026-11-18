import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { hashInvitationToken } from "@/lib/auth/invitations";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { provisionOrResolveUser } from "@/lib/auth/userProvisioning";
import {
  createInsForgeAdminClient,
  createInsForgeServerClient,
} from "@/lib/insforge/server";
import type { StoreRole } from "@/types/domain";

const ROLE_RANK: Record<StoreRole, number> = { viewer: 1, admin: 2, owner: 3 };

const acceptSchema = z.object({
  token: z.string().trim().min(16),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(128).optional(),
});

interface ClaimedInvite {
  id: string;
  store_id: string;
  email: string;
  role: StoreRole;
  expires_at: string;
}

export async function POST(request: NextRequest) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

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

  // Peek first to verify authentication requirement for already-registered users before consuming token
  const { data: preview } = await admin.database
    .from("store_invitations")
    .select("id, email, expires_at, accepted_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (!preview || preview.accepted_at || new Date(preview.expires_at).getTime() <= Date.now()) {
    return NextResponse.json(
      { error: "Esta invitación no existe, ya fue utilizada o ha caducado." },
      { status: 410 }
    );
  }

  const { data: existingUserId } = await admin.database.rpc("resolve_user_id_by_email", {
    p_email: preview.email,
  });

  if (existingUserId) {
    const insforge = await createInsForgeServerClient();
    const { data: sessionData } = await insforge.auth.getCurrentUser();
    const sessionEmail = sessionData?.user?.email?.trim().toLowerCase();
    if (!sessionData?.user || sessionEmail !== preview.email.trim().toLowerCase()) {
      return NextResponse.json(
        {
          error:
            "Este correo ya tiene cuenta. Inicia sesión primero con ese correo para aceptar la invitación.",
        },
        { status: 401 }
      );
    }
  } else if (!parsed.data.password) {
    return NextResponse.json(
      { error: "Introduce una contraseña de al menos 8 caracteres." },
      { status: 400 }
    );
  }

  // Atomically claim the single-use invitation (eliminates TOCTOU race)
  const { data: claimedRows, error: claimError } = await admin.database.rpc(
    "claim_store_invitation",
    { p_token_hash: tokenHash }
  );

  const claimedList = Array.isArray(claimedRows)
    ? (claimedRows as ClaimedInvite[])
    : claimedRows
      ? [claimedRows as ClaimedInvite]
      : [];
  const invite = claimedList[0];

  if (claimError || !invite) {
    return NextResponse.json(
      { error: "Esta invitación ya fue utilizada o ha caducado." },
      { status: 410 }
    );
  }

  const provisioned = await provisionOrResolveUser({
    email: invite.email,
    password: parsed.data.password,
    autoVerifyEmail: true,
  });

  if (!provisioned.ok) {
    return NextResponse.json({ error: provisioned.error }, { status: provisioned.status });
  }

  // Never downgrade an existing higher-privilege role (e.g., stale viewer invite vs owner)
  const { data: currentMember } = await admin.database
    .from("store_members")
    .select("role")
    .eq("store_id", invite.store_id)
    .eq("user_id", provisioned.userId)
    .maybeSingle();

  const existingRole = currentMember?.role as StoreRole | undefined;
  const targetRole =
    existingRole && ROLE_RANK[existingRole] > ROLE_RANK[invite.role]
      ? existingRole
      : invite.role;

  const { error: memberError } = await admin.database
    .from("store_members")
    .upsert(
      [{ store_id: invite.store_id, user_id: provisioned.userId, role: targetRole }],
      { onConflict: "store_id,user_id" }
    );

  if (memberError) {
    console.error("[invitations/accept] member upsert error:", memberError.message);
    return NextResponse.json({ error: "No se pudo asignar el acceso a la tienda." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, email: invite.email });
}
