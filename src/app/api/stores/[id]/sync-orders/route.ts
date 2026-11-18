import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  createInsForgeAdminClient,
  createInsForgeServerClient,
} from "@/lib/insforge/server";
import { incomingOrderSchema, type IncomingOrderInput } from "@/lib/ingest/ordersIngest";
import { upsertIncomingOrders } from "@/lib/ingest/upsertOrders";

const syncBodySchema = z.object({
  createdAfter: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  maxPages: z.coerce.number().int().min(1).max(20).default(5),
});

const uuidSchema = z.string().uuid();

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  if (!uuidSchema.safeParse(storeId).success) {
    return NextResponse.json({ error: "Invalid store id." }, { status: 400 });
  }

  const bodyRaw = await request.json().catch(() => ({}));
  const parsedBody = syncBodySchema.safeParse(bodyRaw);
  if (!parsedBody.success) {
    return NextResponse.json({ error: "Invalid sync parameters." }, { status: 400 });
  }

  const insforge = await createInsForgeServerClient();
  const { data: userData } = await insforge.auth.getCurrentUser();
  const userId = userData?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data: membership } = await insforge.database
    .from("store_members")
    .select("role")
    .eq("store_id", storeId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!membership || (membership.role !== "owner" && membership.role !== "admin")) {
    return NextResponse.json({ error: "Admin or owner role required." }, { status: 403 });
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

  const baseUrl = integration.woo_base_url.replace(/\/+$/, "");
  let totalProcessed = 0;
  let pagesSynced = 0;
  let totalPages = 1;

  for (let page = 1; page <= parsedBody.data.maxPages && page <= totalPages; page++) {
    const feedUrl = new URL(`${baseUrl}/wp-json/endtropia/v1/orders-feed`);
    feedUrl.searchParams.set("limit", "250");
    feedUrl.searchParams.set("page", String(page));
    if (parsedBody.data.createdAfter) {
      feedUrl.searchParams.set("created_after", parsedBody.data.createdAfter);
    }

    const res = await fetch(feedUrl.toString(), {
      headers: {
        "x-feed-secret": integration.woo_feed_secret,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `WooCommerce feed respondió HTTP ${res.status}.` },
        { status: 502 }
      );
    }

    totalPages = Math.max(1, Number(res.headers.get("X-WP-TotalPages") ?? "1") || 1);
    const json: unknown = await res.json();
    if (!Array.isArray(json) || json.length === 0) break;

    const validOrders: IncomingOrderInput[] = [];
    for (const item of json) {
      const parsed = incomingOrderSchema.safeParse({
        ...(typeof item === "object" && item !== null ? item : {}),
        event: "backfill",
      });
      if (parsed.success) validOrders.push(parsed.data);
    }

    const result = await upsertIncomingOrders(storeId, validOrders);
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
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
