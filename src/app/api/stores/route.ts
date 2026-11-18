import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  createInsForgeAdminClient,
  createInsForgeServerClient,
} from "@/lib/insforge/server";
import { slugifyStoreName } from "@/lib/stores/pluginGenerator";
import { validateExternalStoreUrl } from "@/lib/stores/urlSafety";
import type { Store } from "@/types/domain";

const createStoreSchema = z.object({
  name: z.string().trim().min(2, "Nombre de tienda demasiado corto.").max(80),
  slug: z.string().trim().max(48).optional(),
  domain: z.string().trim().max(120).optional().nullable(),
  currency: z.string().trim().length(3).default("EUR"),
  woo_base_url: z.string().trim().max(240).optional().nullable(),
  woo_feed_secret: z.string().trim().max(128).optional().nullable(),
  telegram_chat_id: z.string().trim().max(64).optional().nullable(),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createStoreSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos de tienda inválidos." },
      { status: 400 }
    );
  }

  const insforge = await createInsForgeServerClient();
  const { data: userData } = await insforge.auth.getCurrentUser();
  const userId = userData?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const slug = slugifyStoreName(parsed.data.slug || parsed.data.name);
  if (slug.length < 2) {
    return NextResponse.json(
      { error: "El slug debe tener al menos 2 caracteres alfanuméricos." },
      { status: 400 }
    );
  }

  let cleanWooUrl: string | null = null;
  if (parsed.data.woo_base_url) {
    const urlCheck = validateExternalStoreUrl(parsed.data.woo_base_url);
    if (!urlCheck.ok) {
      return NextResponse.json({ error: urlCheck.error }, { status: 400 });
    }
    cleanWooUrl = urlCheck.url.origin;
  }

  const webhookSecret = randomBytes(24).toString("hex");
  const feedSecret =
    parsed.data.woo_feed_secret?.trim() || randomBytes(16).toString("hex");

  const admin = createInsForgeAdminClient();
  const { data, error } = await admin.database.rpc("create_store_with_owner", {
    p_owner_user_id: userId,
    p_slug: slug,
    p_name: parsed.data.name,
    p_domain: parsed.data.domain || (cleanWooUrl ? new URL(cleanWooUrl).hostname : null),
    p_currency: parsed.data.currency.toUpperCase(),
    p_woo_base_url: cleanWooUrl,
    p_woo_feed_secret: feedSecret,
    p_webhook_secret: webhookSecret,
    p_telegram_chat_id: parsed.data.telegram_chat_id || null,
  });

  if (error) {
    const isDuplicate = error.message.toLowerCase().includes("duplicate");
    return NextResponse.json(
      {
        error: isDuplicate
          ? `Ya existe una tienda con el slug "${slug}".`
          : error.message,
      },
      { status: isDuplicate ? 409 : 500 }
    );
  }

  const rows = Array.isArray(data) ? (data as Store[]) : data ? [data as Store] : [];
  return NextResponse.json({ store: rows[0] ?? null }, { status: 201 });
}
