// Endtropia Hub — Catalog & AI Commerce Feed HTTP Server Helper (Isla 5C-2: M11B)

import { NextResponse } from "next/server";
import { loadStoreFeedContext } from "@/lib/marketplaces/shared/feedLoader";
import { buildCatalogFeedOutput } from "./feedBuilder";
import {
  CATALOG_FEED_CHANNELS,
  catalogFeedConfigInputSchema,
  parseCatalogFeedExtraSettings,
  type CatalogFeedChannelKey,
} from "./types";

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

  const extra = parseCatalogFeedExtraSettings(configRow.extra_settings, def.key);
  const config = catalogFeedConfigInputSchema.parse({
    enabled: Boolean(configRow.enabled),
    condition_attribute: String(configRow.condition_attribute || "pa_estado"),
    ean_priority: Array.isArray(configRow.ean_priority)
      ? configRow.ean_priority
      : def.defaultEanPriority,
    require_valid_ean: Boolean(configRow.require_valid_ean),
    category_filter_mode: configRow.category_filter_mode || "all",
    selected_categories: Array.isArray(configRow.selected_categories)
      ? configRow.selected_categories
      : [],
    price_markup_pct: Number(configRow.price_markup_pct ?? 0),
    price_strategy: configRow.price_strategy === "regular_only" ? "regular_only" : "prefer_sale",
    round_strategy:
      configRow.round_strategy === "95" || configRow.round_strategy === "99"
        ? configRow.round_strategy
        : "exact",
    min_stock_threshold: Number(configRow.min_stock_threshold ?? 1),
    extra_settings: extra,
  });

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
