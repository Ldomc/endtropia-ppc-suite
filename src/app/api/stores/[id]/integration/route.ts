import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  assertSameOriginMutation,
  getTrustedAppOrigin,
  SAFE_FEED_SECRET_REGEX,
} from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { assertSafeExternalUrl } from "@/lib/stores/urlSafety";

const updateIntegrationSchema = z.object({
  woo_base_url: z.string().trim().max(240).optional().nullable(),
  woo_feed_secret: z.string().trim().max(128).optional().nullable(),
  telegram_chat_id: z.string().trim().max(64).optional().nullable(),
  telegram_bot_token: z.string().trim().max(128).optional().nullable(),
  clear_telegram_bot_token: z.boolean().optional(),
  rotate_webhook_secret: z.boolean().optional(),
  rotate_feed_secret: z.boolean().optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

function maskSecret(secret?: string | null): string | null {
  if (!secret || secret.length < 16) return secret ? "••••••" : null;
  return `••••••${secret.slice(-4)}`;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const { data, error } = await admin.database
    .from("store_integrations")
    .select("woo_base_url, woo_feed_secret, webhook_secret, telegram_chat_id, telegram_bot_token, updated_at")
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) {
    console.error("[integration] GET error:", error.message);
    return NextResponse.json({ error: "No se pudo leer la integración." }, { status: 500 });
  }

  const appOrigin = getTrustedAppOrigin(request);
  return NextResponse.json(
    {
      integration: {
        woo_base_url: data?.woo_base_url ?? "",
        has_feed_secret: Boolean(data?.woo_feed_secret),
        feed_secret_preview: maskSecret(data?.woo_feed_secret),
        webhook_secret_preview: maskSecret(data?.webhook_secret),
        webhook_url: `${appOrigin}/api/ingest/orders`,
        telegram_chat_id: data?.telegram_chat_id ?? "",
        has_telegram_bot_token: Boolean(data?.telegram_bot_token),
        telegram_bot_token_preview: maskSecret(data?.telegram_bot_token),
        updated_at: data?.updated_at ?? null,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateIntegrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parámetros de integración inválidos." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  const { data: existing } = await admin.database
    .from("store_integrations")
    .select("woo_base_url, woo_feed_secret")
    .eq("store_id", storeId)
    .maybeSingle();

  const patch: Record<string, string | null> = {};

  if (parsed.data.woo_base_url !== undefined) {
    if (parsed.data.woo_base_url) {
      const check = await assertSafeExternalUrl(parsed.data.woo_base_url);
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      patch.woo_base_url = check.url.origin;
      // Rotate feed secret if woo_base_url origin changed and no explicit replacement was provided
      if (
        existing?.woo_base_url &&
        existing.woo_base_url !== check.url.origin &&
        !parsed.data.woo_feed_secret
      ) {
        patch.woo_feed_secret = randomBytes(24).toString("hex");
      }
    } else {
      patch.woo_base_url = null;
    }
  }

  if (parsed.data.woo_feed_secret) {
    if (!SAFE_FEED_SECRET_REGEX.test(parsed.data.woo_feed_secret)) {
      return NextResponse.json(
        { error: "El Feed Secret debe tener 16-128 caracteres alfanuméricos (.-_)." },
        { status: 400 }
      );
    }
    patch.woo_feed_secret = parsed.data.woo_feed_secret;
  } else if (parsed.data.rotate_feed_secret || !existing?.woo_feed_secret) {
    patch.woo_feed_secret = randomBytes(24).toString("hex");
  }

  if (parsed.data.telegram_chat_id !== undefined) {
    if (parsed.data.telegram_chat_id && !/^-?\d{5,20}$/.test(parsed.data.telegram_chat_id)) {
      return NextResponse.json(
        { error: "El Telegram Chat ID debe ser numérico (ej. -1001234567890)." },
        { status: 400 }
      );
    }
    patch.telegram_chat_id = parsed.data.telegram_chat_id || null;
  }

  if (parsed.data.clear_telegram_bot_token) {
    patch.telegram_bot_token = null;
  } else if (parsed.data.telegram_bot_token) {
    if (!/^\d{5,15}:[A-Za-z0-9_-]{20,80}$/.test(parsed.data.telegram_bot_token)) {
      return NextResponse.json(
        { error: "El formato del Telegram Bot Token no es válido (ej. 123456789:AAH...)." },
        { status: 400 }
      );
    }
    patch.telegram_bot_token = parsed.data.telegram_bot_token;
  }

  if (parsed.data.rotate_webhook_secret) {
    patch.webhook_secret = randomBytes(24).toString("hex");
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ ok: true, unchanged: true });
  }

  const { error } = await admin.database
    .from("store_integrations")
    .update(patch)
    .eq("store_id", storeId);

  if (error) {
    console.error("[integration] PATCH error:", error.message);
    return NextResponse.json({ error: "No se pudo actualizar la integración." }, { status: 500 });
  }

  return NextResponse.json(
    { ok: true, rotated: Boolean(parsed.data.rotate_webhook_secret) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
