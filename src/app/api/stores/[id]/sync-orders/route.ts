import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { incomingOrderSchema, type IncomingOrderInput } from "@/lib/ingest/ordersIngest";
import { upsertIncomingOrders } from "@/lib/ingest/upsertOrders";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { assertSafeExternalUrl } from "@/lib/stores/urlSafety";

const MAX_FEED_BYTES = 2 * 1024 * 1024;

const syncBodySchema = z.object({
  createdAfter: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  maxPages: z.coerce.number().int().min(1).max(20).default(5),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const bodyRaw = await request.json().catch(() => ({}));
  const parsedBody = syncBodySchema.safeParse(bodyRaw);
  if (!parsedBody.success) {
    return NextResponse.json({ error: "Invalid sync parameters." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  const { data: integration } = await admin.database
    .from("store_integrations")
    .select("woo_base_url, woo_feed_secret")
    .eq("store_id", storeId)
    .maybeSingle();

  if (!integration?.woo_base_url || !integration.woo_feed_secret) {
    return NextResponse.json(
      { error: "WooCommerce feed URL o secret no configurados para esta tienda." },
      { status: 422 }
    );
  }

  const urlCheck = await assertSafeExternalUrl(integration.woo_base_url);
  if (!urlCheck.ok) {
    return NextResponse.json({ error: urlCheck.error }, { status: 400 });
  }

  let totalProcessed = 0;
  let pagesSynced = 0;
  let totalPages = 1;

  for (let page = 1; page <= parsedBody.data.maxPages && page <= totalPages; page++) {
    const feedUrl = new URL("/wp-json/endtropia/v1/orders-feed", urlCheck.url.origin);
    feedUrl.searchParams.set("limit", "250");
    feedUrl.searchParams.set("page", String(page));
    if (parsedBody.data.createdAfter) {
      feedUrl.searchParams.set("created_after", parsedBody.data.createdAfter);
    }

    let res: Response;
    try {
      res = await fetch(feedUrl.toString(), {
        headers: {
          "x-feed-secret": integration.woo_feed_secret,
          Accept: "application/json",
        },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      return NextResponse.json(
        { error: "Error de red o redirección bloqueada consultando WooCommerce." },
        { status: 502 }
      );
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: `WooCommerce feed respondió HTTP ${res.status}.` },
        { status: 502 }
      );
    }

    const rawText = await res.text().catch(() => "");
    if (!rawText || Buffer.byteLength(rawText, "utf8") > MAX_FEED_BYTES) {
      return NextResponse.json(
        { error: "Respuesta del feed de WooCommerce inválida o demasiado grande." },
        { status: 502 }
      );
    }

    let json: unknown;
    try {
      json = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ error: "Respuesta JSON inválida de WooCommerce." }, { status: 502 });
    }

    totalPages = Math.max(1, Number(res.headers.get("X-WP-TotalPages") ?? "1") || 1);
    if (!Array.isArray(json) || json.length === 0) break;

    const validOrders: IncomingOrderInput[] = [];
    for (const item of json.slice(0, 250)) {
      const parsed = incomingOrderSchema.safeParse({
        ...(typeof item === "object" && item !== null ? item : {}),
        event: "backfill",
      });
      if (parsed.success) validOrders.push(parsed.data);
    }

    const result = await upsertIncomingOrders(storeId, validOrders);
    if (result.error) {
      console.error("[sync-orders] upsert error:", result.error);
      return NextResponse.json({ error: "Error guardando pedidos sincronizados." }, { status: 500 });
    }

    totalProcessed += result.processed;
    pagesSynced += 1;
  }

  return NextResponse.json({
    ok: true,
    pagesSynced,
    totalPages,
    processed: totalProcessed,
  });
}
