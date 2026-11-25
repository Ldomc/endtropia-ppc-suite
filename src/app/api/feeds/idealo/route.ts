// Endtropia Hub — Public Idealo XML Feed Endpoint
// Serves UTF-8 XML catalog with optional per-store feed token protection

import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import type { StoreCategoryNode } from "@/lib/marketplaces/mirakl/categoryTree";
import {
  buildIdealoXmlFeed,
  type IdealoChannelOverride,
  type IdealoProductItem,
} from "@/lib/marketplaces/idealo/feedBuilder";
import { idealoConfigInputSchema, parseIdealoExtraSettings } from "@/lib/marketplaces/idealo/types";

export const dynamic = "force-dynamic";

function safeTokenEqual(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function fetchStoreProducts(
  admin: ReturnType<typeof createInsForgeAdminClient>,
  storeId: string
): Promise<IdealoProductItem[]> {
  const PAGE_SIZE = 1000;
  const all: IdealoProductItem[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await admin.database
      .from("products")
      .select(
        "id, woo_product_id, sku, ean, title, description, short_description, brand, product_url, image_url, product_type, regular_price, sale_price, stock_quantity, stock_status, status, attributes"
      )
      .eq("store_id", storeId)
      .eq("status", "publish")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    const batch = (data as unknown as IdealoProductItem[]) || [];
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return all;
}

export async function GET(request: NextRequest) {
  const storeSlug = request.nextUrl.searchParams.get("store")?.trim().toLowerCase() || "";
  if (!storeSlug || !/^[a-z0-9-]+$/.test(storeSlug)) {
    return NextResponse.json({ error: "Parámetro store inválido." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  const { data: store } = await admin.database
    .from("stores")
    .select("id, slug, domain, active")
    .eq("slug", storeSlug)
    .eq("active", true)
    .maybeSingle();

  if (!store) {
    return NextResponse.json({ error: "Tienda no encontrada." }, { status: 404 });
  }

  const [modRes, cfgRes, credRes, integRes] = await Promise.all([
    admin.database
      .from("store_modules")
      .select("enabled")
      .eq("store_id", store.id)
      .eq("module_key", "marketplace_idealo")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_configs")
      .select("*")
      .eq("store_id", store.id)
      .eq("channel_key", "idealo")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", store.id)
      .eq("channel_key", "idealo")
      .maybeSingle(),
    admin.database
      .from("store_integrations")
      .select("woo_base_url")
      .eq("store_id", store.id)
      .maybeSingle(),
  ]);

  if (!modRes.data?.enabled) {
    return NextResponse.json(
      { error: "Módulo marketplace_idealo desactivado en /admin para esta tienda." },
      { status: 404 }
    );
  }
  if (!cfgRes.data?.enabled) {
    return NextResponse.json(
      { error: "Feed de Idealo pausado en /marketplaces (activa 'Feed activo' y guarda)." },
      { status: 404 }
    );
  }

  const extra = parseIdealoExtraSettings(cfgRes.data.extra_settings);
  if (extra.require_feed_token) {
    const provided =
      request.nextUrl.searchParams.get("token")?.trim() ||
      request.headers.get("x-feed-token")?.trim() ||
      "";
    const expected = (credRes.data?.api_key || "").trim();
    if (!expected || !provided || !safeTokenEqual(provided, expected)) {
      return NextResponse.json({ error: "Token de feed inválido o ausente." }, { status: 401 });
    }
  }

  const config = idealoConfigInputSchema.parse({
    enabled: cfgRes.data.enabled,
    condition_attribute: cfgRes.data.condition_attribute || "pa_estado",
    ean_priority: Array.isArray(cfgRes.data.ean_priority) ? cfgRes.data.ean_priority : ["ean_idealo", "ean", "global_unique_id"],
    require_valid_ean: Boolean(cfgRes.data.require_valid_ean),
    category_filter_mode: cfgRes.data.category_filter_mode || "all",
    selected_categories: Array.isArray(cfgRes.data.selected_categories) ? cfgRes.data.selected_categories : [],
    min_stock_threshold: cfgRes.data.min_stock_threshold ?? 1,
    extra_settings: extra,
  });

  const [products, overridesRes, reservationsRes, categoriesRes] = await Promise.all([
    fetchStoreProducts(admin, store.id),
    admin.database
      .from("product_channel_overrides")
      .select("product_id, custom_title, custom_price, safety_stock, publish_status")
      .eq("store_id", store.id)
      .eq("channel_key", "idealo"),
    admin.database
      .from("stock_reservations")
      .select("product_id, quantity")
      .eq("store_id", store.id)
      .eq("status", "reserved")
      .gt("expires_at", new Date().toISOString()),
    admin.database.rpc("get_store_categories", { p_store_id: store.id }),
  ]);

  const overrides: Record<string, IdealoChannelOverride> = {};
  for (const row of (overridesRes.data as IdealoChannelOverride[] | null) || []) {
    overrides[row.product_id] = row;
  }

  const activeReservations: Record<string, number> = {};
  for (const row of (reservationsRes.data as Array<{ product_id: string; quantity: number }> | null) || []) {
    activeReservations[row.product_id] = (activeReservations[row.product_id] || 0) + (Number(row.quantity) || 0);
  }

  const appBaseUrl = (process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin).replace(/\/+$/, "");
  const storeBaseUrl = integRes.data?.woo_base_url || (store.domain ? `https://${store.domain}` : null);

  const { xml, stats } = buildIdealoXmlFeed({
    storeSlug: store.slug,
    appBaseUrl,
    storeBaseUrl,
    products,
    overrides,
    activeReservations,
    storeCategories: (categoriesRes.data as StoreCategoryNode[] | null) || [],
    config,
  });

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Content-Disposition": `inline; filename="idealo-${store.slug}.xml"`,
      "Cache-Control": "private, max-age=300",
      "X-Endtropia-Exported": String(stats.exported),
    },
  });
}
