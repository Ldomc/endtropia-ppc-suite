import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  assertSameOriginMutation,
  getTrustedAppOrigin,
} from "@/lib/auth/requestGuards";
import {
  createStoreInvitationRecord,
  provisionOrResolveUser,
} from "@/lib/auth/userProvisioning";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { requireSuperAdmin } from "@/lib/stores/adminAuth";
import { invalidateSessionCache } from "@/lib/stores/getAccessibleStores";
import { slugifyStoreName } from "@/lib/stores/pluginGenerator";
import { assertSafeExternalUrl } from "@/lib/stores/urlSafety";
import type { Store } from "@/types/domain";

const provisionSchema = z.object({
  store_id: z.string().uuid().optional().nullable(),
  new_store_name: z.string().trim().max(80).optional().nullable(),
  new_store_url: z.string().trim().max(240).optional().nullable(),
  email: z.string().trim().email("Introduce un correo electrónico válido."),
  role: z.enum(["owner", "admin", "viewer"]).default("owner"),
  mode: z.enum(["invite", "direct"]).default("direct"),
  password: z.string().max(128).optional(),
});

export async function POST(request: NextRequest) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = provisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  const admin = createInsForgeAdminClient();
  let targetStoreId = parsed.data.store_id ?? null;

  if (!targetStoreId) {
    const storeName = parsed.data.new_store_name?.trim() ?? "";
    const slug = slugifyStoreName(storeName);
    if (slug.length < 2) {
      return NextResponse.json(
        { error: "Selecciona una tienda existente o indica el nombre de la nueva tienda." },
        { status: 400 }
      );
    }

    let cleanWooUrl: string | null = null;
    if (parsed.data.new_store_url) {
      const check = await assertSafeExternalUrl(parsed.data.new_store_url);
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      cleanWooUrl = check.url.origin;
    }

    const { data, error } = await admin.database.rpc("create_store_with_owner", {
      p_owner_user_id: auth.userId,
      p_slug: slug,
      p_name: storeName,
      p_domain: cleanWooUrl ? new URL(cleanWooUrl).hostname : null,
      p_currency: "EUR",
      p_woo_base_url: cleanWooUrl,
      p_woo_feed_secret: randomBytes(24).toString("hex"),
      p_webhook_secret: randomBytes(24).toString("hex"),
      p_telegram_chat_id: null,
    });

    if (error) {
      const isDup = error.message.toLowerCase().includes("duplicate");
      if (!isDup) console.error("[admin/provision] store create error:", error.message);
      return NextResponse.json(
        {
          error: isDup
            ? `Ya existe una tienda con slug "${slug}".`
            : "No se pudo crear la tienda.",
        },
        { status: isDup ? 409 : 500 }
      );
    }

    const rows = Array.isArray(data) ? (data as Store[]) : data ? [data as Store] : [];
    targetStoreId = rows[0]?.id ?? null;
  }

  if (!targetStoreId) {
    return NextResponse.json({ error: "No se pudo resolver la tienda destino." }, { status: 500 });
  }

  const email = parsed.data.email.toLowerCase();

  // Honor mode === "invite" explicitly even if the email already exists
  if (parsed.data.mode === "invite") {
    const invite = await createStoreInvitationRecord({
      storeId: targetStoreId,
      email,
      role: parsed.data.role,
      invitedBy: auth.userId,
      appOrigin: getTrustedAppOrigin(request),
    });
    if (!invite.ok) {
      return NextResponse.json({ error: invite.error }, { status: 500 });
    }
    return NextResponse.json(
      { ok: true, mode: "invited", storeId: targetStoreId, inviteUrl: invite.inviteUrl },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  }

  const provisioned = await provisionOrResolveUser({
    email,
    password: parsed.data.password,
    autoVerifyEmail: true,
  });
  if (!provisioned.ok) {
    return NextResponse.json({ error: provisioned.error }, { status: provisioned.status });
  }

  const { error } = await admin.database
    .from("store_members")
    .upsert(
      [{ store_id: targetStoreId, user_id: provisioned.userId, role: parsed.data.role }],
      { onConflict: "store_id,user_id" }
    );

  if (error) {
    const isLastOwner = error.message.toLowerCase().includes("last owner");
    if (!isLastOwner) console.error("[admin/provision] upsert error:", error.message);
    return NextResponse.json(
      {
        error: isLastOwner
          ? "No puedes quitar el rol owner al último propietario de la tienda."
          : "No se pudo asignar el usuario.",
      },
      { status: isLastOwner ? 400 : 500 }
    );
  }

  invalidateSessionCache(provisioned.userId);

  return NextResponse.json(
    { ok: true, mode: provisioned.created ? "created" : "assigned", storeId: targetStoreId },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(request: NextRequest) {
  const csrf = assertSameOriginMutation(request, false);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const memberId = request.nextUrl.searchParams.get("member_id");
  if (!memberId || !z.string().uuid().safeParse(memberId).success) {
    return NextResponse.json({ error: "Valid member_id required." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  const { data: deletedMember, error } = await admin.database
    .from("store_members")
    .delete()
    .eq("id", memberId)
    .select("user_id")
    .maybeSingle();

  if (error) {
    const isLastOwner = error.message.toLowerCase().includes("last owner");
    if (!isLastOwner) console.error("[admin/provision] DELETE error:", error.message);
    return NextResponse.json(
      {
        error: isLastOwner
          ? "No puedes eliminar al último propietario de la tienda."
          : "No se pudo revocar el acceso.",
      },
      { status: isLastOwner ? 400 : 500 }
    );
  }

  if (deletedMember?.user_id) {
    invalidateSessionCache(String(deletedMember.user_id));
  }

  return NextResponse.json({ ok: true });
}
