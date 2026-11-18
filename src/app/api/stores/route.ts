import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isPublicSignupEnabled } from "@/lib/auth/invitations";
import {
  assertSameOriginMutation,
  SAFE_FEED_SECRET_REGEX,
} from "@/lib/auth/requestGuards";
import {
  createInsForgeAdminClient,
  createInsForgeServerClient,
} from "@/lib/insforge/server";
import { requireSuperAdmin } from "@/lib/stores/adminAuth";
import { slugifyStoreName } from "@/lib/stores/pluginGenerator";
import { assertSafeExternalUrl } from "@/lib/stores/urlSafety";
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
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  // When public self-service is disabled, only Super Admins can provision new tenant stores
  let ownerUserId: string;
  if (!isPublicSignupEnabled(process.env.ALLOW_PUBLIC_SIGNUP)) {
    const adminAuth = await requireSuperAdmin();
    if (!adminAuth.ok) {
      return NextResponse.json(
        { error: "Solo un Super Admin puede crear nuevas tiendas en esta instancia." },
        { status: adminAuth.status }
      );
    }
    ownerUserId = adminAuth.userId;
  } else {
    const insforge = await createInsForgeServerClient();
    const { data: userData } = await insforge.auth.getCurrentUser();
    if (!userData?.user?.id) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    ownerUserId = userData.user.id;
  }

  const body = await request.json().catch(() => null);
  const parsed = createStoreSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos de tienda inválidos." },
      { status: 400 }
    );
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
    const urlCheck = await assertSafeExternalUrl(parsed.data.woo_base_url);
    if (!urlCheck.ok) {
      return NextResponse.json({ error: urlCheck.error }, { status: 400 });
    }
    cleanWooUrl = urlCheck.url.origin;
  }

  let feedSecret = randomBytes(24).toString("hex");
  if (parsed.data.woo_feed_secret) {
    if (!SAFE_FEED_SECRET_REGEX.test(parsed.data.woo_feed_secret)) {
      return NextResponse.json(
        { error: "El Feed Secret debe tener 16-128 caracteres alfanuméricos (.-_)." },
        { status: 400 }
      );
    }
    feedSecret = parsed.data.woo_feed_secret;
  }

  const webhookSecret = randomBytes(24).toString("hex");
  const admin = createInsForgeAdminClient();
  const { data, error } = await admin.database.rpc("create_store_with_owner", {
    p_owner_user_id: ownerUserId,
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
    if (!isDuplicate) console.error("[api/stores] create error:", error.message);
    return NextResponse.json(
      {
        error: isDuplicate
          ? `Ya existe una tienda con el slug "${slug}".`
          : "No se pudo crear la tienda.",
      },
      { status: isDuplicate ? 409 : 500 }
    );
  }

  const rows = Array.isArray(data) ? (data as Store[]) : data ? [data as Store] : [];
  return NextResponse.json({ store: rows[0] ?? null }, { status: 201 });
}
