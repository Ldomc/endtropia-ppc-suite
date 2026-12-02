import type { StoreRole } from "../../types/domain.ts";

export function canManageStoreMembers(role: StoreRole): boolean {
  return role === "owner" || role === "admin";
}

export function getAssignableRoles(actorRole: StoreRole): StoreRole[] {
  if (actorRole === "owner") return ["viewer", "admin", "owner"];
  if (actorRole === "admin") return ["viewer", "admin"];
  return [];
}

export function canAssignStoreRole(actorRole: StoreRole, targetRole: StoreRole): boolean {
  return getAssignableRoles(actorRole).includes(targetRole);
}

export function canModifyStoreMember(params: {
  actorRole: StoreRole;
  actorIsSuperAdmin: boolean;
  targetRole: StoreRole;
  targetIsPlatformAdmin: boolean;
}): boolean {
  if (params.actorRole === "viewer") return false;
  if (params.targetIsPlatformAdmin && !params.actorIsSuperAdmin) return false;
  if (params.actorRole === "admin" && params.targetRole === "owner") return false;
  return true;
}

export function canRevokeStoreInvitation(actorRole: StoreRole, inviteRole: StoreRole): boolean {
  if (actorRole === "owner") return true;
  if (actorRole === "admin") return inviteRole !== "owner";
  return false;
}
