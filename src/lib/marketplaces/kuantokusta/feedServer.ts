// Endtropia Hub — KuantoKusta Feed Server Helper
// Enforces mandatory hash32 capability-token auth (anti-tenant-enumeration) and builds UTF-8 XML response

import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import type { StoreCategoryNode } from "@/lib/marketplaces/mirakl/categoryTree";
import {
  buildKuantoKustaXmlFeed,
  type KuantoKustaChannelOverride,
  type KuantoKustaProductItem,
} from "./feedBuilder";
import { kuantoKustaConfigInputSchema, parseKuantoKustaExtraSettings } from "./types";

function safeTokenEqual(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function fetchStoreProducts(
  admin: ReturnType<typeof createInsForgeAdminClient>,
  storeId: string
): Promise<KuantoKustaProductItem[]> {
  const PAGE_SIZE = 1000;
  const all: KuantoKustaProductItem[] = [];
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
    const batch = (data as unknown as KuantoKustaProductItem[]) || [];
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return all;
}

export async function serveKuantoKustaXmlFeed(params: {
  storeSlug: string;
  providedToken: string;
}): Promise<NextResponse> {
  const { storeSlug, providedToken } = params;
  if (!storeSlug || !/^[a-z0-9-]+$/.test(storeSlug) || !providedToken) {
    return NextResponse.json({ error: "Feed no autorizado." }, { status: 401 });
  }

  const admin = createInsForgeAdminClient();
  const { data: store } = await admin.database
    .from("stores")
    .select("id, slug, domain, active")
    .eq("slug", storeSlug)
    .eq("active", true)
    .maybeSingle();

  if (!store) {
    return NextResponse.json({ error: "Feed no autorizado." }, { status: 401 });
  }

  const [modRes, cfgRes, credRes, integRes] = await Promise.all([
    admin.database
      .from("store_modules")
      .select("enabled")
      .eq("store_id", store.id)
      .eq("module_key", "marketplace_kuantokusta")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_configs")
      .select("*")
      .eq("store_id", store.id)
      .eq("channel_key", "kuantokusta")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", store.id)
      .eq("channel_key", "kuantokusta")
      .maybeSingle(),
    admin.database
      .from("store_integrations")
      .select("woo_base_url")
      .eq("store_id", store.id)
      .maybeSingle(),
  ]);

  const expectedToken = (credRes.data?.api_key || "").trim();
  if (!expectedToken || !safeTokenEqual(providedToken, expectedToken)) {
    return NextResponse.json({ error: "Feed no autorizado." }, { status: 401 });
  }

  if (!modRes.data?.enabled) {
    return NextResponse.json(
      { error: "Módulo marketplace_kuantokusta desactivado en /admin para esta tienda." },
      { status: 404 }
    );
  }
  if (!cfgRes.data?.enabled) {
    return NextResponse.json(
      { error: "Feed de KuantoKusta pausado en /marketplaces (activa 'Feed activo' y guarda)." },
      { status: 404 }
    );
  }

  const extra = parseKuantoKustaExtraSettings(cfgRes.data.extra_settings);
  const config = kuantoKustaConfigInputSchema.parse({
    enabled: cfgRes.data.enabled,
    condition_attribute: cfgRes.data.condition_attribute || "pa_estado",
    ean_priority: Array.isArray(cfgRes.data.ean_priority)
      ? cfgRes.data.ean_priority
      : ["ean_kuantokusta", "ean", "global_unique_id"],
    require_valid_ean: Boolean(cfgRes.data.require_valid_ean),
    category_filter_mode: cfgRes.data.category_filter_mode || "all",
    selected_categories: Array.isArray(cfgRes.data.selected_categories)
      ? cfgRes.data.selected_categories
      : [],
    price_markup_pct: cfgRes.data.price_markup_pct ?? 7,
    price_strategy: cfgRes.data.price_strategy || "prefer_sale",
    round_strategy: cfgRes.data.round_strategy || "exact",
    min_stock_threshold: cfgRes.data.min_stock_threshold ?? 1,
    extra_settings: extra,
  });

  const [products, overridesRes, reservationsRes, categoriesRes] = await Promise.all([
    fetchStoreProducts(admin, store.id),
    admin.database
      .from("product_channel_overrides")
      .select("product_id, custom_title, custom_price, safety_stock, publish_status")
      .eq("store_id", store.id)
      .eq("channel_key", "kuantokusta"),
    admin.database
      .from("stock_reservations")
      .select("product_id, quantity")
      .eq("store_id", store.id)
      .eq("status", "reserved")
      .gt("expires_at", new Date().toISOString()),
    admin.database.rpc("get_store_categories", { p_store_id: store.id }),
  ]);

  const overrides: Record<string, KuantoKustaChannelOverride> = {};
  for (const row of (overridesRes.data as KuantoKustaChannelOverride[] | null) || []) {
    overrides[row.product_id] = row;
  }

  const activeReservations: Record<string, number> = {};
  for (const row of (reservationsRes.data as Array<{ product_id: string; quantity: number }> | null) || []) {
    activeReservations[row.product_id] =
      (activeReservations[row.product_id] || 0) + (Number(row.quantity) || 0);
  }

  const storeBaseUrl =
    integRes.data?.woo_base_url || (store.domain ? `https://${store.domain}` : null);

  const { xml, stats } = buildKuantoKustaXmlFeed({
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
      "Content-Disposition": `inline; filename="kuantokusta-${store.slug}.xml"`,
      "Cache-Control": "private, max-age=300",
      "X-Endtropia-Exported": String(stats.exported),
      "X-Endtropia-Skipped-Unmapped": String(stats.skippedUnmappedCondition),
    },
  });
}
