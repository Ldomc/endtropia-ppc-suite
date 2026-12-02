import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { canModifyStoreMember } from "@/lib/stores/memberPermissions";
import type { StoreRole } from "@/types/domain";

export async function getPlatformAdminIdSet(): Promise<Set<string>> {
  const admin = createInsForgeAdminClient();
  const { data } = await admin.database.from("platform_admins").select("user_id");
  const ids = new Set<string>();
  for (const row of (data ?? []) as Array<{ user_id: string }>) {
    if (row.user_id) ids.add(String(row.user_id));
  }
  return ids;
}

export async function authorizeTargetMemberMutation(params: {
  storeId: string;
  memberId: string;
  actorUserId: string;
  actorRole: StoreRole;
}): Promise<
  | { ok: true; target: { id: string; user_id: string; role: StoreRole } }
  | { ok: false; status: number; error: string }
> {
  const admin = createInsForgeAdminClient();
  const [targetRes, platformAdminIds] = await Promise.all([
    admin.database
      .from("store_members")
      .select("id, user_id, role")
      .eq("id", params.memberId)
      .eq("store_id", params.storeId)
      .maybeSingle(),
    getPlatformAdminIdSet(),
  ]);

  const target = targetRes.data as { id: string; user_id: string; role: StoreRole } | null;
  if (!target) {
    return { ok: false, status: 404, error: "Miembro no encontrado." };
  }

  if (
    !canModifyStoreMember({
      actorRole: params.actorRole,
      actorIsSuperAdmin: platformAdminIds.has(params.actorUserId),
      targetRole: target.role,
      targetIsPlatformAdmin: platformAdminIds.has(target.user_id),
    })
  ) {
    return {
      ok: false,
      status: 403,
      error: "No tienes permisos para modificar a este miembro.",
    };
  }

  return { ok: true, target };
}
