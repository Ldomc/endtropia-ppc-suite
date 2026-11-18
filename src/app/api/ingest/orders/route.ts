import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { incomingOrderSchema, type IncomingOrderInput } from "@/lib/ingest/ordersIngest";
import { upsertIncomingOrders } from "@/lib/ingest/upsertOrders";
import { sendOptionalTelegramRescueAlert } from "@/lib/notifications/telegramRescue";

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
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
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
    return NextResponse.json({ error: "Missing webhook secret." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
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

  const headerSlug = request.headers.get("x-store-slug")?.trim().toLowerCase();
  const slugs = Array.from(
    new Set(
      parsedOrders
        .map((o) => o.client_slug?.toLowerCase() ?? headerSlug)
        .filter((s): s is string => Boolean(s))
    )
  );

  if (slugs.length !== 1 || !slugs[0]) {
    return NextResponse.json(
      { error: "All orders in a request must target a single valid client_slug." },
      { status: 400 }
    );
  }

  const admin = createInsForgeAdminClient();
  const { data: storeRow, error: storeError } = await admin.database
    .from("stores")
    .select("id, slug, name, active")
    .eq("slug", slugs[0])
    .maybeSingle();

  if (storeError || !storeRow || !storeRow.active) {
    return NextResponse.json({ error: "Store not found or inactive." }, { status: 404 });
  }

  const { data: integration } = await admin.database
    .from("store_integrations")
    .select("webhook_secret, telegram_chat_id")
    .eq("store_id", storeRow.id)
    .maybeSingle();

  if (!integration?.webhook_secret || !safeEqual(providedSecret, integration.webhook_secret)) {
    return NextResponse.json({ error: "Unauthorized webhook secret." }, { status: 401 });
  }

  const result = await upsertIncomingOrders(storeRow.id, parsedOrders);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  // Optional per-store rescue Telegram alert (only if store configured telegram_chat_id + bot token)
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
