import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { validateExternalStoreUrl } from "@/lib/stores/urlSafety";

const updateIntegrationSchema = z.object({
  woo_base_url: z.string().trim().max(240).optional().nullable(),
  woo_feed_secret: z.string().trim().max(128).optional().nullable(),
  telegram_chat_id: z.string().trim().max(64).optional().nullable(),
  rotate_webhook_secret: z.boolean().optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

function maskSecret(secret?: string | null): string | null {
  if (!secret || secret.length < 6) return null;
  return `••••••${secret.slice(-6)}`;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const { data, error } = await admin.database
    .from("store_integrations")
    .select("woo_base_url, woo_feed_secret, webhook_secret, telegram_chat_id, updated_at")
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const appOrigin =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
    request.nextUrl.origin;

  return NextResponse.json({
    integration: {
      woo_base_url: data?.woo_base_url ?? "",
      has_feed_secret: Boolean(data?.woo_feed_secret),
      feed_secret_preview: maskSecret(data?.woo_feed_secret),
      webhook_secret_preview: maskSecret(data?.webhook_secret),
      webhook_url: `${appOrigin}/api/ingest/orders`,
      telegram_chat_id: data?.telegram_chat_id ?? "",
      updated_at: data?.updated_at ?? null,
    },
  });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateIntegrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parámetros de integración inválidos." }, { status: 400 });
  }

  const patch: Record<string, string | null> = {};

  if (parsed.data.woo_base_url !== undefined) {
    if (parsed.data.woo_base_url) {
      const check = validateExternalStoreUrl(parsed.data.woo_base_url);
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      patch.woo_base_url = check.url.origin;
    } else {
      patch.woo_base_url = null;
    }
  }

  if (parsed.data.woo_feed_secret) {
    if (parsed.data.woo_feed_secret.length < 8) {
      return NextResponse.json(
        { error: "El Feed Secret debe tener al menos 8 caracteres." },
        { status: 400 }
      );
    }
    patch.woo_feed_secret = parsed.data.woo_feed_secret;
  }

  if (parsed.data.telegram_chat_id !== undefined) {
    patch.telegram_chat_id = parsed.data.telegram_chat_id || null;
  }

  if (parsed.data.rotate_webhook_secret) {
    patch.webhook_secret = randomBytes(24).toString("hex");
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ ok: true, unchanged: true });
  }

  const admin = createInsForgeAdminClient();
  const { error } = await admin.database
    .from("store_integrations")
    .update(patch)
    .eq("store_id", storeId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    rotated: Boolean(parsed.data.rotate_webhook_secret),
  });
}
