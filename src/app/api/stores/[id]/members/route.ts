import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  assertSameOriginMutation,
  getTrustedAppOrigin,
} from "@/lib/auth/requestGuards";
import { createStoreInvitationRecord } from "@/lib/auth/userProvisioning";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { invalidateSessionCache } from "@/lib/stores/getAccessibleStores";
import {
  canAssignStoreRole,
  canManageStoreMembers,
  canModifyStoreMember,
  canRevokeStoreInvitation,
  getAssignableRoles,
} from "@/lib/stores/memberPermissions";
import {
  authorizeTargetMemberMutation,
  getPlatformAdminIdSet,
} from "@/lib/stores/memberQueries";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import type { StoreRole } from "@/types/domain";

const inviteMemberSchema = z.object({
  email: z.string().trim().email("Introduce un correo electrónico válido."),
  role: z.enum(["owner", "admin", "viewer"]).default("viewer"),
});

const patchMemberSchema = z.object({
  member_id: z.string().uuid(),
  role: z.enum(["owner", "admin", "viewer"]),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface MemberWithEmail {
  id: string;
  store_id: string;
  user_id: string;
  email: string;
  role: StoreRole;
  created_at: string;
}

interface PendingInviteRow {
  id: string;
  email: string;
  role: StoreRole;
  expires_at: string;
  created_at: string;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const canManage = canManageStoreMembers(auth.role);

  const [membersRes, invitesRes, platformAdminIds] = await Promise.all([
    admin.database.rpc("get_store_members_with_email", { p_store_id: storeId }),
    canManage
      ? admin.database
          .from("store_invitations")
          .select("id, email, role, expires_at, created_at")
          .eq("store_id", storeId)
          .is("accepted_at", null)
          .gt("expires_at", new Date().toISOString())
          .order("created_at", { ascending: false })
          .limit(30)
      : Promise.resolve({ data: [], error: null }),
    getPlatformAdminIdSet(),
  ]);

  if (membersRes.error) {
    console.error("[members] GET error:", membersRes.error.message);
    return NextResponse.json({ error: "No se pudieron cargar los miembros." }, { status: 500 });
  }

  const actorIsSuperAdmin = platformAdminIds.has(auth.userId);
  const allMembers = (membersRes.data ?? []) as MemberWithEmail[];
  const visibleMembers = (
    auth.role === "viewer" ? allMembers.filter((m) => m.user_id === auth.userId) : allMembers
  ).map((m) => ({
    ...m,
    can_manage: canModifyStoreMember({
      actorRole: auth.role,
      actorIsSuperAdmin,
      targetRole: m.role,
      targetIsPlatformAdmin: platformAdminIds.has(m.user_id),
    }),
  }));

  const visibleInvites = ((invitesRes.data ?? []) as PendingInviteRow[]).filter((inv) =>
    canRevokeStoreInvitation(auth.role, inv.role)
  );

  return NextResponse.json(
    {
      members: visibleMembers,
      pendingInvitations: visibleInvites,
      callerRole: auth.role,
      assignableRoles: getAssignableRoles(auth.role),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = inviteMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  if (!canAssignStoreRole(auth.role, parsed.data.role)) {
    return NextResponse.json(
      { error: "Solo un owner puede invitar usuarios con rol owner." },
      { status: 403 }
    );
  }

  const admin = createInsForgeAdminClient();
  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const { data: existingUserId } = await admin.database.rpc("resolve_user_id_by_email", {
    p_email: normalizedEmail,
  });

  if (existingUserId) {
    const { data: existingMember } = await admin.database
      .from("store_members")
      .select("id")
      .eq("store_id", storeId)
      .eq("user_id", String(existingUserId))
      .maybeSingle();

    if (existingMember) {
      return NextResponse.json(
        { error: "Este usuario ya pertenece a esta tienda. Edita su rol en la lista." },
        { status: 409 }
      );
    }
  }

  const invite = await createStoreInvitationRecord({
    storeId,
    email: normalizedEmail,
    role: parsed.data.role,
    invitedBy: auth.userId,
    appOrigin: getTrustedAppOrigin(request),
  });

  if (!invite.ok) {
    return NextResponse.json({ error: invite.error }, { status: 500 });
  }

  return NextResponse.json(
    { ok: true, mode: "invited", inviteUrl: invite.inviteUrl, expiresAt: invite.expiresAt },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parámetros inválidos." }, { status: 400 });
  }

  if (!canAssignStoreRole(auth.role, parsed.data.role)) {
    return NextResponse.json(
      { error: "Solo un owner puede asignar el rol owner." },
      { status: 403 }
    );
  }

  const targetCheck = await authorizeTargetMemberMutation({
    storeId,
    memberId: parsed.data.member_id,
    actorUserId: auth.userId,
    actorRole: auth.role,
  });
  if (!targetCheck.ok) {
    return NextResponse.json({ error: targetCheck.error }, { status: targetCheck.status });
  }

  const admin = createInsForgeAdminClient();
  const { error } = await admin.database
    .from("store_members")
    .update({ role: parsed.data.role })
    .eq("id", targetCheck.target.id)
    .eq("store_id", storeId);

  if (error) {
    const isLastOwner = error.message.toLowerCase().includes("last owner");
    if (!isLastOwner) console.error("[members] PATCH error:", error.message);
    return NextResponse.json(
      {
        error: isLastOwner
          ? "No puedes quitar el rol owner al último propietario de la tienda."
          : "No se pudo actualizar el rol.",
      },
      { status: isLastOwner ? 400 : 500 }
    );
  }

  invalidateSessionCache(targetCheck.target.user_id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request, false);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const invitationId = request.nextUrl.searchParams.get("invitation_id");
  if (invitationId && z.string().uuid().safeParse(invitationId).success) {
    const { data: inv } = await admin.database
      .from("store_invitations")
      .select("role")
      .eq("id", invitationId)
      .eq("store_id", storeId)
      .maybeSingle();

    if (inv && !canRevokeStoreInvitation(auth.role, inv.role as StoreRole)) {
      return NextResponse.json(
        { error: "No puedes revocar una invitación de propietario." },
        { status: 403 }
      );
    }

    await admin.database
      .from("store_invitations")
      .delete()
      .eq("id", invitationId)
      .eq("store_id", storeId);
    return NextResponse.json({ ok: true });
  }

  const memberId = request.nextUrl.searchParams.get("member_id");
  if (!memberId || !z.string().uuid().safeParse(memberId).success) {
    return NextResponse.json({ error: "Valid member_id required." }, { status: 400 });
  }

  const targetCheck = await authorizeTargetMemberMutation({
    storeId,
    memberId,
    actorUserId: auth.userId,
    actorRole: auth.role,
  });
  if (!targetCheck.ok) {
    return NextResponse.json({ error: targetCheck.error }, { status: targetCheck.status });
  }

  const { error } = await admin.database
    .from("store_members")
    .delete()
    .eq("id", targetCheck.target.id)
    .eq("store_id", storeId);

  if (error) {
    const isLastOwner = error.message.toLowerCase().includes("last owner");
    if (!isLastOwner) console.error("[members] DELETE error:", error.message);
    return NextResponse.json(
      {
        error: isLastOwner
          ? "No puedes eliminar al último propietario de la tienda."
          : "No se pudo eliminar el miembro.",
      },
      { status: isLastOwner ? 400 : 500 }
    );
  }

  invalidateSessionCache(targetCheck.target.user_id);
  return NextResponse.json({ ok: true });
}
