import assert from "node:assert/strict";
import test from "node:test";
import {
  canAssignStoreRole,
  canManageStoreMembers,
  canModifyStoreMember,
  canRevokeStoreInvitation,
  getAssignableRoles,
} from "./memberPermissions.ts";

test("canManageStoreMembers grants access to owner and admin only", () => {
  assert.equal(canManageStoreMembers("owner"), true);
  assert.equal(canManageStoreMembers("admin"), true);
  assert.equal(canManageStoreMembers("viewer"), false);
});

test("admin can assign viewer/admin but never owner", () => {
  assert.deepEqual(getAssignableRoles("admin"), ["viewer", "admin"]);
  assert.equal(canAssignStoreRole("admin", "viewer"), true);
  assert.equal(canAssignStoreRole("admin", "admin"), true);
  assert.equal(canAssignStoreRole("admin", "owner"), false);

  assert.deepEqual(getAssignableRoles("owner"), ["viewer", "admin", "owner"]);
  assert.equal(canAssignStoreRole("owner", "owner"), true);
});

test("canModifyStoreMember protects owners and platform_admins from store admins", () => {
  // Store admin managing viewer/admin -> allowed
  assert.equal(
    canModifyStoreMember({
      actorRole: "admin",
      actorIsSuperAdmin: false,
      targetRole: "viewer",
      targetIsPlatformAdmin: false,
    }),
    true
  );

  // Store admin managing owner -> blocked
  assert.equal(
    canModifyStoreMember({
      actorRole: "admin",
      actorIsSuperAdmin: false,
      targetRole: "owner",
      targetIsPlatformAdmin: false,
    }),
    false
  );

  // Non-super-admin owner trying to remove a platform_admin -> blocked
  assert.equal(
    canModifyStoreMember({
      actorRole: "owner",
      actorIsSuperAdmin: false,
      targetRole: "admin",
      targetIsPlatformAdmin: true,
    }),
    false
  );

  // Super Admin owner -> allowed
  assert.equal(
    canModifyStoreMember({
      actorRole: "owner",
      actorIsSuperAdmin: true,
      targetRole: "owner",
      targetIsPlatformAdmin: true,
    }),
    true
  );
});

test("canRevokeStoreInvitation prevents admin from revoking owner invitations", () => {
  assert.equal(canRevokeStoreInvitation("admin", "viewer"), true);
  assert.equal(canRevokeStoreInvitation("admin", "admin"), true);
  assert.equal(canRevokeStoreInvitation("admin", "owner"), false);
  assert.equal(canRevokeStoreInvitation("owner", "owner"), true);
});
