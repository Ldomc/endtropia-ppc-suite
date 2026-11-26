import { buildInviteUrl, generateInvitationToken } from "@/lib/auth/invitations";
import { hashPassword } from "@/lib/auth/password";
import { getPgPool } from "@/lib/db/pool";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import type { StoreRole } from "@/types/domain";

export type ProvisionUserResult =
  | { ok: true; userId: string; created: boolean }
  | { ok: false; error: string; status: number };

export async function provisionOrResolveUser(params: {
  email: string;
  password?: string;
  autoVerifyEmail?: boolean;
}): Promise<ProvisionUserResult> {
  const email = params.email.trim().toLowerCase();
  const admin = createInsForgeAdminClient();

  const { data: existingId } = await admin.database.rpc("resolve_user_id_by_email", {
    p_email: email,
  });

  if (existingId) {
    return { ok: true, userId: String(existingId), created: false };
  }

  if (!params.password || params.password.length < 8) {
    return {
      ok: false,
      status: 400,
      error: "Para crear un usuario nuevo introduce una contraseña de al menos 8 caracteres.",
    };
  }

  const passwordHash = hashPassword(params.password);
  const pool = getPgPool();

  try {
    const res = await pool.query<{ id: string }>(
      `
        INSERT INTO auth.users (email, password_hash, email_verified)
        VALUES ($1, $2, $3)
        RETURNING id
      `,
      [email, passwordHash, Boolean(params.autoVerifyEmail)]
    );
    const newUserId = res.rows[0]?.id;
    if (!newUserId) {
      return { ok: false, status: 500, error: "No se pudo localizar el usuario registrado." };
    }
    return { ok: true, userId: newUserId, created: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes("duplicate")) {
      const { data: resolved } = await admin.database.rpc("resolve_user_id_by_email", {
        p_email: email,
      });
      if (resolved) return { ok: true, userId: String(resolved), created: false };
    }
    return { ok: false, status: 400, error: "No se pudo registrar la cuenta de usuario." };
  }
}

export async function createStoreInvitationRecord(params: {
  storeId: string;
  email: string;
  role: StoreRole;
  invitedBy: string;
  appOrigin: string;
}): Promise<{ ok: true; inviteUrl: string; expiresAt: string } | { ok: false; error: string }> {
  const admin = createInsForgeAdminClient();
  const normalizedEmail = params.email.trim().toLowerCase();
  const { token, tokenHash } = generateInvitationToken();
  const expiresAt = new Date(Date.now() + 7 * 86_400_000).toISOString();

  // Revoke any older unaccepted invitations for the same store + email before issuing a fresh one
  await admin.database
    .from("store_invitations")
    .delete()
    .eq("store_id", params.storeId)
    .ilike("email", normalizedEmail)
    .is("accepted_at", null);

  const { error } = await admin.database.from("store_invitations").insert([
    {
      store_id: params.storeId,
      email: normalizedEmail,
      role: params.role,
      token_hash: tokenHash,
      invited_by: params.invitedBy,
      expires_at: expiresAt,
    },
  ]);

  if (error) {
    return { ok: false, error: "No se pudo crear la invitación." };
  }

  return {
    ok: true,
    inviteUrl: buildInviteUrl(params.appOrigin, token),
    expiresAt,
  };
}
