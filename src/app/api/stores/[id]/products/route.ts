import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";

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
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(10, Number(searchParams.get("limit")) || 25));
  const offset = (page - 1) * limit;

  const client = await createInsForgeServerClient();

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

  const { data, count, error } = await query
    .order("updated_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json(
      { error: "Error al consultar productos", details: error.message },
      { status: 500 }
    );
  }

  const total = count || 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return NextResponse.json({
    products: data || [],
    total,
    page,
    limit,
    totalPages,
  });
}
