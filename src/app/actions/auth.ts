"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { verifyPassword } from "@/lib/auth/password";
import { sanitizeNextPath } from "@/lib/auth/redirects";
import {
  createSessionForUser,
  getCurrentSessionUser,
  revokeCurrentSession,
} from "@/lib/auth/session";
import { getPgPool } from "@/lib/db/pool";
import { invalidateSessionCache } from "@/lib/stores/getAccessibleStores";

const signInSchema = z.object({
  email: z.string().trim().email("Introduce un correo electrónico válido."),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres."),
  next: z.string().optional(),
});

export interface AuthFormState {
  error: string | null;
}

export async function signInAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Credenciales inválidas." };
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const pool = getPgPool();
  const res = await pool.query<{ id: string; password_hash: string; email_verified: boolean }>(
    `
      SELECT id, password_hash, email_verified
      FROM auth.users
      WHERE lower(email) = $1
      LIMIT 1
    `,
    [normalizedEmail]
  );

  const user = res.rows[0];
  if (!user || !user.email_verified || !verifyPassword(parsed.data.password, user.password_hash)) {
    return {
      error: "Correo o contraseña incorrectos, o cuenta pendiente de verificación.",
    };
  }

  const [cookieStore, reqHeaders] = await Promise.all([cookies(), headers()]);
  await createSessionForUser(user.id, cookieStore, reqHeaders);
  invalidateSessionCache(user.id);
  redirect(sanitizeNextPath(parsed.data.next));
}

export async function signOutAction(): Promise<void> {
  const [cookieStore, reqHeaders] = await Promise.all([cookies(), headers()]);
  const currentUser = await getCurrentSessionUser(cookieStore);
  await revokeCurrentSession(cookieStore, reqHeaders);
  if (currentUser?.id) {
    invalidateSessionCache(currentUser.id);
  }
  redirect("/login");
}
