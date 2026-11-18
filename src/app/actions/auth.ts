"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuthActions } from "@insforge/sdk/ssr";
import { z } from "zod";
import { getAuthCookieOptions } from "@/lib/auth/cookieSecurity";
import { sanitizeNextPath } from "@/lib/auth/redirects";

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

  const [cookieStore, reqHeaders] = await Promise.all([cookies(), headers()]);
  const auth = createAuthActions({
    cookies: cookieStore,
    options: getAuthCookieOptions(reqHeaders),
  });
  const { data, error } = await auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data?.user) {
    return {
      error: "Correo o contraseña incorrectos, o cuenta pendiente de verificación.",
    };
  }

  redirect(sanitizeNextPath(parsed.data.next));
}

export async function signOutAction(): Promise<void> {
  const [cookieStore, reqHeaders] = await Promise.all([cookies(), headers()]);
  const auth = createAuthActions({
    cookies: cookieStore,
    options: getAuthCookieOptions(reqHeaders),
  });
  await auth.signOut();
  redirect("/login");
}
