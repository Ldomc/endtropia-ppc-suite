import { createClient } from "@insforge/sdk";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { buildInviteUrl, generateInvitationToken } from "@/lib/auth/invitations";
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

  const baseUrl = process.env.NEXT_PUBLIC_INSFORGE_URL;
  const anonKey = process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY;
  if (!baseUrl || !anonKey) {
    return { ok: false, status: 500, error: "Configuración InsForge incompleta." };
  }

  const authClient = createClient({ baseUrl, anonKey });
  const signUpRes = await authClient.auth.signUp({ email, password: params.password });
  if (signUpRes.error) {
    return { ok: false, status: 400, error: "No se pudo registrar la cuenta de usuario." };
  }

  let newUserId = signUpRes.data?.user?.id ?? null;
  if (!newUserId) {
    const { data: resolved } = await admin.database.rpc("resolve_user_id_by_email", {
      p_email: email,
    });
    newUserId = resolved ? String(resolved) : null;
  }

  if (!newUserId) {
    return { ok: false, status: 500, error: "No se pudo localizar el usuario registrado." };
  }

  if (params.autoVerifyEmail) {
    await admin.database.rpc("verify_user_email_by_id", { p_user_id: newUserId });
  }
  return { ok: true, userId: newUserId, created: true };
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
