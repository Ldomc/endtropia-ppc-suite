import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isPublicSignupEnabled } from "@/lib/auth/invitations";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { provisionOrResolveUser } from "@/lib/auth/userProvisioning";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { slugifyStoreName } from "@/lib/stores/pluginGenerator";

const signupSchema = z.object({
  email: z.string().trim().email("Introduce un correo electrónico válido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(128),
  store_name: z.string().trim().min(2, "Indica el nombre de tu tienda.").max(80),
});

export async function POST(request: NextRequest) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  if (!isPublicSignupEnabled(process.env.ALLOW_PUBLIC_SIGNUP)) {
    return NextResponse.json(
      { error: "El registro público está desactivado. Solicita una invitación al administrador." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  const slug = slugifyStoreName(parsed.data.store_name);
  if (slug.length < 2) {
    return NextResponse.json({ error: "Nombre de tienda inválido." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  const { data: existingUser } = await admin.database.rpc("resolve_user_id_by_email", {
    p_email: parsed.data.email.toLowerCase(),
  });
  if (existingUser) {
    return NextResponse.json(
      { error: "Ya existe una cuenta registrada con ese correo." },
      { status: 409 }
    );
  }

  // Self-service signup requires genuine email verification (never auto-verify unowned emails)
  const created = await provisionOrResolveUser({
    email: parsed.data.email,
    password: parsed.data.password,
    autoVerifyEmail: false,
  });
  if (!created.ok) {
    return NextResponse.json({ error: created.error }, { status: created.status });
  }

  const { error: storeError } = await admin.database.rpc("create_store_with_owner", {
    p_owner_user_id: created.userId,
    p_slug: `${slug}-${randomBytes(3).toString("hex")}`,
    p_name: parsed.data.store_name,
    p_domain: null,
    p_currency: "EUR",
    p_woo_base_url: null,
    p_woo_feed_secret: randomBytes(24).toString("hex"),
    p_webhook_secret: randomBytes(24).toString("hex"),
    p_telegram_chat_id: null,
  });

  if (storeError) {
    console.error("[auth/signup] store create error:", storeError.message);
    return NextResponse.json({ error: "No se pudo completar el alta de tienda." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, email: parsed.data.email }, { status: 201 });
}
