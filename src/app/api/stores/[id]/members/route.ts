import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  assertSameOriginMutation,
  getTrustedAppOrigin,
} from "@/lib/auth/requestGuards";
import { createStoreInvitationRecord } from "@/lib/auth/userProvisioning";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { invalidateSessionCache } from "@/lib/stores/getAccessibleStores";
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

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const [membersRes, invitesRes] = await Promise.all([
    admin.database.rpc("get_store_members_with_email", { p_store_id: storeId }),
    auth.role === "owner"
      ? admin.database
          .from("store_invitations")
          .select("id, email, role, expires_at, created_at")
          .eq("store_id", storeId)
          .is("accepted_at", null)
          .gt("expires_at", new Date().toISOString())
          .order("created_at", { ascending: false })
          .limit(30)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (membersRes.error) {
    console.error("[members] GET error:", membersRes.error.message);
    return NextResponse.json({ error: "No se pudieron cargar los miembros." }, { status: 500 });
  }

  const allMembers = (membersRes.data ?? []) as MemberWithEmail[];
  // Match RLS boundary: viewers can only inspect their own membership row
  const visibleMembers =
    auth.role === "viewer"
      ? allMembers.filter((m) => m.user_id === auth.userId)
      : allMembers;

  return NextResponse.json(
    {
      members: visibleMembers,
      pendingInvitations: invitesRes.data ?? [],
      callerRole: auth.role,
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
  const auth = await requireStoreRole(storeId, ["owner"]);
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

  // Always issue an explicit invitation token so store owners cannot pre-squat global accounts,
  // enumerate platform emails, or attach external users without consent.
  const invite = await createStoreInvitationRecord({
    storeId,
    email: parsed.data.email,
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
  const auth = await requireStoreRole(storeId, ["owner"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parámetros inválidos." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  // DB trigger trg_store_members_protect_last_owner enforces atomic >=1 owner invariant
  const { data: updatedMember, error } = await admin.database
    .from("store_members")
    .update({ role: parsed.data.role })
    .eq("id", parsed.data.member_id)
    .eq("store_id", storeId)
    .select("user_id")
    .maybeSingle();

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
  if (updatedMember?.user_id) {
    invalidateSessionCache(String(updatedMember.user_id));
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request, false);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const invitationId = request.nextUrl.searchParams.get("invitation_id");
  if (invitationId && z.string().uuid().safeParse(invitationId).success) {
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

  const { data: deletedMember, error } = await admin.database
    .from("store_members")
    .delete()
    .eq("id", memberId)
    .eq("store_id", storeId)
    .select("user_id")
    .maybeSingle();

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
  if (deletedMember?.user_id) {
    invalidateSessionCache(String(deletedMember.user_id));
  }
  return NextResponse.json({ ok: true });
}
