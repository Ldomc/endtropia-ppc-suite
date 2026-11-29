// Endtropia Hub — Catalog & AI Commerce Feed HTTP Server Helper (Isla 5C-2: M11B)

import { NextResponse } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import type { StoreCategoryNode } from "@/lib/marketplaces/shared/categoryTree";
import {
  loadStoreFeedContext,
  type FeedChannelOverrideRow,
  type FeedProductRow,
} from "@/lib/marketplaces/shared/feedLoader";
import { buildCatalogFeedOutput } from "./feedBuilder";
import {
  CATALOG_FEED_CHANNELS,
  catalogFeedConfigInputSchema,
  parseCatalogFeedExtraSettings,
  type CatalogFeedChannelKey,
  type CatalogFeedStats,
} from "./types";

function buildParsedConfig(def: (typeof CATALOG_FEED_CHANNELS)[CatalogFeedChannelKey], configRow: Record<string, unknown>) {
  const extra = parseCatalogFeedExtraSettings(configRow.extra_settings, def.key);
  return catalogFeedConfigInputSchema.parse({
    enabled: Boolean(configRow.enabled),
    condition_attribute: String(configRow.condition_attribute || "pa_estado"),
    ean_priority: Array.isArray(configRow.ean_priority) ? configRow.ean_priority : def.defaultEanPriority,
    require_valid_ean: Boolean(configRow.require_valid_ean),
    category_filter_mode: configRow.category_filter_mode || "all",
    selected_categories: Array.isArray(configRow.selected_categories) ? configRow.selected_categories : [],
    price_markup_pct: Number(configRow.price_markup_pct ?? 0),
    price_strategy: configRow.price_strategy === "regular_only" ? "regular_only" : "prefer_sale",
    round_strategy: configRow.round_strategy === "95" || configRow.round_strategy === "99" ? configRow.round_strategy : "exact",
    min_stock_threshold: Number(configRow.min_stock_threshold ?? 1),
    extra_settings: extra,
  });
}

export async function computeCatalogFeedStatsForStore(params: {
  storeId: string;
  channelKey: CatalogFeedChannelKey;
}): Promise<CatalogFeedStats> {
  const { storeId, channelKey } = params;
  const def = CATALOG_FEED_CHANNELS[channelKey];
  const admin = createInsForgeAdminClient();
  const [storeRes, cfgRes, integRes, ovRes, rsvRes, catRes] = await Promise.all([
    admin.database.from("stores").select("name, domain").eq("id", storeId).maybeSingle(),
    admin.database.from("store_marketplace_configs").select("*").eq("store_id", storeId).eq("channel_key", def.key).maybeSingle(),
    admin.database.from("store_integrations").select("woo_base_url").eq("store_id", storeId).maybeSingle(),
    admin.database.from("product_channel_overrides").select("product_id, custom_title, custom_price, safety_stock, publish_status").eq("store_id", storeId).eq("channel_key", def.key),
    admin.database.from("stock_reservations").select("product_id, quantity").eq("store_id", storeId).eq("status", "reserved").gt("expires_at", new Date().toISOString()),
    admin.database.rpc("get_store_categories", { p_store_id: storeId }),
  ]);

  const products: FeedProductRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await admin.database
      .from("products")
      .select("id, woo_product_id, sku, ean, title, description, short_description, brand, product_url, image_url, gallery_urls, product_type, regular_price, sale_price, stock_quantity, stock_status, status, attributes")
      .eq("store_id", storeId)
      .eq("status", "publish")
      .order("id", { ascending: true })
      .range(from, from + 999);
    const batch = (data as unknown as FeedProductRow[]) || [];
    products.push(...batch);
    if (batch.length < 1000) break;
  }

  const overrides: Record<string, FeedChannelOverrideRow> = {};
  for (const row of (ovRes.data as FeedChannelOverrideRow[] | null) ?? []) overrides[row.product_id] = row;
  const activeReservations: Record<string, number> = {};
  for (const r of (rsvRes.data as Array<{ product_id: string; quantity: number }> | null) ?? []) {
    activeReservations[r.product_id] = (activeReservations[r.product_id] ?? 0) + (Number(r.quantity) || 0);
  }

  const config = buildParsedConfig(def, (cfgRes.data as Record<string, unknown> | null) ?? {});
  const baseUrl = integRes.data?.woo_base_url || (storeRes.data?.domain ? `https://${storeRes.data.domain}` : null);
  return buildCatalogFeedOutput({
    channelKey: def.key,
    storeName: String(storeRes.data?.name || "Tienda"),
    storeBaseUrl: baseUrl,
    products,
    overrides,
    activeReservations,
    storeCategories: Array.isArray(catRes.data) ? (catRes.data as StoreCategoryNode[]) : [],
    config,
  }).stats;
}

export async function serveCatalogFeed(params: {
  channelKey: CatalogFeedChannelKey;
  storeSlug: string;
  providedToken: string;
}): Promise<NextResponse> {
  const def = CATALOG_FEED_CHANNELS[params.channelKey];
  const loaded = await loadStoreFeedContext({
    storeSlug: params.storeSlug,
    providedToken: params.providedToken,
    channelKey: def.key,
    moduleKey: def.moduleKey,
    channelLabel: def.label,
  });

  if (!loaded.ok) return loaded.response;

  const { store, configRow, storeBaseUrl, products, overrides, activeReservations, storeCategories } =
    loaded.ctx;

  const config = buildParsedConfig(def, configRow);

  const { body, contentType, stats } = buildCatalogFeedOutput({
    channelKey: def.key,
    storeName: store.name,
    storeBaseUrl,
    products,
    overrides,
    activeReservations,
    storeCategories,
    config,
  });

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "no-store, max-age=0",
      "X-Feed-Channel": def.key,
      "X-Feed-Exported": String(stats.exported),
      "X-Feed-Skipped-Unmapped": String(stats.skippedUnmappedCondition),
    },
  });
}
