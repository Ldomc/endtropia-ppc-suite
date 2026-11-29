import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import type { ProductChannelStateSummary } from "@/types/catalog";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";
  const stockStatus = searchParams.get("stock_status")?.trim() || "";
  const channel = searchParams.get("channel")?.trim() || "";
  const channelStatus = searchParams.get("channel_status")?.trim() || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(10, Number(searchParams.get("limit")) || 25));
  const offset = (page - 1) * limit;

  const client = await createInsForgeServerClient();

  // Active channels for the store
  const { data: configs } = await client.database
    .from("store_marketplace_configs")
    .select("channel_key")
    .eq("store_id", storeId)
    .eq("enabled", true);
  const activeChannels = Array.from(
    new Set((configs || []).map((c: { channel_key: string }) => c.channel_key))
  );

  let query = client.database
    .from("products")
    .select(
      "id, store_id, woo_product_id, sku, ean, title, slug, product_url, description, short_description, brand, attributes, regular_price, sale_price, stock_quantity, stock_status, status, condition, product_type, parent_id, image_url, sync_status, last_sync_error, version, last_synced_at, updated_at",
      { count: "exact" }
    )
    .eq("store_id", storeId);

  if (q) {
    query = query.or(`title.ilike.%${q}%,sku.ilike.%${q}%,ean.ilike.%${q}%`);
  }

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  if (stockStatus && stockStatus !== "all") {
    query = query.eq("stock_status", stockStatus);
  }

  if (channel && channel !== "all") {
    let stateFilterQuery = client.database
      .from("product_channel_states")
      .select("product_id")
      .eq("store_id", storeId)
      .eq("channel_key", channel);

    if (channelStatus && channelStatus !== "all") {
      stateFilterQuery = stateFilterQuery.eq("sync_status", channelStatus);
    }

    const { data: matchedStates } = await stateFilterQuery;
    const matchedProductIds = Array.from(
      new Set((matchedStates || []).map((s: { product_id: string }) => s.product_id))
    );

    if (matchedProductIds.length === 0) {
      return NextResponse.json({
        products: [],
        total: 0,
        page,
        limit,
        totalPages: 1,
        activeChannels,
      });
    }
    query = query.in("id", matchedProductIds);
  }

  const { data, count, error } = await query
    .order("updated_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json(
      { error: "Error al consultar productos", details: error.message },
      { status: 500 }
    );
  }

  const productIds = (data || []).map((p: { id: string }) => p.id);
  const channelStatesByProduct: Record<string, ProductChannelStateSummary[]> = {};

  if (productIds.length > 0) {
    const { data: states } = await client.database
      .from("product_channel_states")
      .select(
        "product_id, channel_key, sync_status, published_price, published_stock, last_sync_error, last_synced_at"
      )
      .eq("store_id", storeId)
      .in("product_id", productIds);

    if (states) {
      for (const st of states as Array<{
        product_id: string;
        channel_key: string;
        sync_status: "synced" | "omitted" | "error";
        published_price: number | null;
        published_stock: number | null;
        last_sync_error: string | null;
        last_synced_at: string;
      }>) {
        if (!channelStatesByProduct[st.product_id]) {
          channelStatesByProduct[st.product_id] = [];
        }
        channelStatesByProduct[st.product_id]!.push({
          channel_key: st.channel_key,
          sync_status: st.sync_status,
          published_price: st.published_price != null ? Number(st.published_price) : null,
          published_stock: st.published_stock != null ? Number(st.published_stock) : null,
          last_sync_error: st.last_sync_error,
          last_synced_at: st.last_synced_at,
        });
      }
    }
  }

  const enrichedProducts = (data || []).map((p: Record<string, unknown> & { id: string }) => ({
    ...p,
    channel_states: channelStatesByProduct[p.id] || [],
  }));

  const total = count || 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return NextResponse.json({
    products: enrichedProducts,
    total,
    page,
    limit,
    totalPages,
    activeChannels,
  });
}
