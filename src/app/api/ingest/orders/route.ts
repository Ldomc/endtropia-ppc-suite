import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { incomingOrderSchema, type IncomingOrderInput } from "@/lib/ingest/ordersIngest";
import { upsertIncomingOrders } from "@/lib/ingest/upsertOrders";
import { enqueueSystemJob } from "@/lib/jobs/jobWorker";
import { sendOptionalTelegramRescueAlert } from "@/lib/notifications/telegramRescue";
import { invalidateMetricsCache } from "@/lib/stores/getStoreMetricsData";

const MAX_BODY_BYTES = 512 * 1024;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function extractSecret(request: NextRequest): string | null {
  const header = request.headers.get("x-webhook-secret")?.trim();
  if (header) return header;
  const auth = request.headers.get("authorization");
  if (auth?.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim() || null;
  }
  return null;
}

function safeEqual(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a, "utf8").digest();
  const hashB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(hashA, hashB);
}

function normalizeBodyItems(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object" && "orders" in raw && Array.isArray(raw.orders)) {
    return raw.orders;
  }
  return raw && typeof raw === "object" ? [raw] : [];
}

export async function POST(request: NextRequest) {
  const providedSecret = extractSecret(request);
  if (!providedSecret) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rawText = await request.text().catch(() => null);
  if (!rawText || Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Invalid or oversized payload." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const rawItems = normalizeBodyItems(body);
  if (rawItems.length === 0 || rawItems.length > 250) {
    return NextResponse.json(
      { error: "Payload must include between 1 and 250 orders." },
      { status: 400 }
    );
  }

  // Extract slug cleanly before running full Zod schema on 250 orders
  const headerSlug = request.headers.get("x-store-slug")?.trim().toLowerCase() ?? "";
  const resolvedSlugs: string[] = [];
  for (const item of rawItems) {
    const itemSlug =
      item && typeof item === "object" && "client_slug" in item && typeof item.client_slug === "string"
        ? item.client_slug.trim().toLowerCase()
        : headerSlug;
    if (!itemSlug || !SLUG_REGEX.test(itemSlug)) {
      return NextResponse.json(
        { error: "All orders in a request must target a single valid client_slug." },
        { status: 400 }
      );
    }
    resolvedSlugs.push(itemSlug);
  }

  const uniqueSlugs = Array.from(new Set(resolvedSlugs));
  if (uniqueSlugs.length !== 1 || !uniqueSlugs[0]) {
    return NextResponse.json(
      { error: "All orders in a request must target a single valid client_slug." },
      { status: 400 }
    );
  }

  const admin = createInsForgeAdminClient();
  const { data: storeRow } = await admin.database
    .from("stores")
    .select("id, slug, name, active")
    .eq("slug", uniqueSlugs[0])
    .maybeSingle();

  const { data: integration } = storeRow?.active
    ? await admin.database
        .from("store_integrations")
        .select("webhook_secret, telegram_chat_id")
        .eq("store_id", storeRow.id)
        .maybeSingle()
    : { data: null };

  // Uniform 401 prevents active store slug enumeration
  if (
    !storeRow?.active ||
    !integration?.webhook_secret ||
    !safeEqual(providedSecret, integration.webhook_secret)
  ) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const parsedOrders: IncomingOrderInput[] = [];
  for (const item of rawItems) {
    const parsed = incomingOrderSchema.safeParse(item);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order payload.", details: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }
    parsedOrders.push(parsed.data);
  }

  const result = await upsertIncomingOrders(storeRow.id, parsedOrders);
  if (result.error) {
    console.error("[ingest/orders] upsert error:", result.error);
    return NextResponse.json({ error: "Failed to persist orders." }, { status: 500 });
  }

  invalidateMetricsCache(storeRow.id);
  const todayIsoDate = new Date().toISOString().slice(0, 10);
  void enqueueSystemJob({
    admin,
    storeId: storeRow.id,
    jobType: "refresh_daily_kpis",
    payload: { from_date: todayIsoDate },
    idempotencyKey: `kpi:${storeRow.id}:${todayIsoDate}`,
  }).catch(() => {});

  if (integration.telegram_chat_id && parsedOrders.length <= 5) {
    await Promise.all(
      parsedOrders.map((order) =>
        sendOptionalTelegramRescueAlert({
          storeName: storeRow.name,
          telegramChatId: integration.telegram_chat_id,
          order,
        })
      )
    );
  }

  return NextResponse.json({
    ok: true,
    store: storeRow.slug,
    processed: result.processed,
  });
}
