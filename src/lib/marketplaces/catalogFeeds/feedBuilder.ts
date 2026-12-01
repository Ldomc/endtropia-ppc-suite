// Endtropia Hub — Pure Catalog & AI Commerce Feed Builder (Isla 5C-2: M11B)
// Applies strict pa_estado mapping, reservations, net commission gross-up and hierarchical category rules

import { calculateOfferPrice } from "../shared/pricing.ts";
import { resolveOfferEan } from "../shared/eanWaterfall.ts";
import {
  buildCategoryHierarchyIndex,
  getProductCategoryLayers,
  type CategoryHierarchyIndex,
  type StoreCategoryNode,
} from "../shared/categoryTree.ts";
import { isProductInCategoryFilter } from "../shared/offerHelpers.ts";
import {
  buildUrlWithUtms,
  formatCategoriesBreadcrumb,
  renderCatalogRssXml,
  sanitizeUrl,
  stripHtml,
  type NormalizedFeedItem,
} from "./feedFormatters.ts";
import { renderMetaCatalogXml } from "./metaFormatter.ts";
import { renderOpenAiJsonl } from "./openaiFormatter.ts";
import {
  CATALOG_FEED_CHANNELS,
  findCatalogConditionCaseInsensitive,
  type CatalogFeedChannelKey,
  type CatalogFeedConfigInput,
  type CatalogFeedStats,
} from "./types.ts";

export interface CatalogFeedProductItem {
  id: string;
  woo_product_id: number;
  sku: string | null;
  ean: string | null;
  title: string;
  description?: string | null;
  short_description?: string | null;
  brand?: string | null;
  product_url?: string | null;
  image_url?: string | null;
  gallery_urls?: string[] | null;
  product_type: "simple" | "variable" | "variation";
  regular_price: number;
  sale_price: number | null;
  stock_quantity: number;
  stock_status: "instock" | "outofstock" | "onbackorder";
  status: "publish" | "draft" | "pending" | "private";
  attributes: Record<string, unknown>;
}

export interface CatalogFeedOverrideItem {
  product_id: string;
  custom_title?: string | null;
  custom_price?: number | null;
  safety_stock?: number;
  publish_status?: "published" | "paused" | "excluded";
}

export interface BuildCatalogFeedParams {
  channelKey: CatalogFeedChannelKey;
  storeName: string;
  storeBaseUrl?: string | null;
  products: CatalogFeedProductItem[];
  overrides?: Record<string, CatalogFeedOverrideItem>;
  activeReservations?: Record<string, number>;
  storeCategories?: StoreCategoryNode[];
  config: CatalogFeedConfigInput;
}

export interface BuildCatalogFeedResult {
  body: string;
  contentType: string;
  stats: CatalogFeedStats;
}

function computePrices(
  product: CatalogFeedProductItem,
  override: CatalogFeedOverrideItem | undefined,
  markupPct: number,
  config: CatalogFeedConfigInput
): { regularPrice: string; salePrice: string; finalPrice: number } {
  if (override?.custom_price != null && override.custom_price > 0) {
    return { regularPrice: override.custom_price.toFixed(2), salePrice: "", finalPrice: override.custom_price };
  }
  const regularPrice = calculateOfferPrice({
    regularPrice: Number(product.regular_price) || 0,
    priceStrategy: "regular_only",
    markupPct,
    roundStrategy: config.round_strategy,
  });
  let salePrice = "";
  const rawSale = product.sale_price != null ? Number(product.sale_price) : null;
  if (config.price_strategy !== "regular_only" && rawSale != null && rawSale > 0 && rawSale < (Number(product.regular_price) || 0)) {
    const candidate = calculateOfferPrice({
      regularPrice: rawSale,
      priceStrategy: "regular_only",
      markupPct,
      roundStrategy: config.round_strategy,
    });
    if (Number(candidate) > 0 && Number(candidate) < Number(regularPrice)) {
      salePrice = candidate;
    }
  }
  return { regularPrice, salePrice, finalPrice: salePrice ? Number(salePrice) : Number(regularPrice) };
}

function resolveGoogleProductCategory(
  attrs: Record<string, unknown>,
  categoryRules: Record<string, string>,
  fallback: string,
  hierarchyIndex?: CategoryHierarchyIndex
): string {
  if (categoryRules && Object.keys(categoryRules).length > 0) {
    for (const layer of getProductCategoryLayers(attrs, hierarchyIndex)) {
      for (const [key, val] of Object.entries(categoryRules)) {
        const cleanVal = val.trim();
        if (cleanVal && layer.has(key.trim().toLowerCase())) return cleanVal;
      }
    }
  }
  return fallback;
}

export function buildCatalogFeedOutput(params: BuildCatalogFeedParams): BuildCatalogFeedResult {
  const { channelKey, storeName, storeBaseUrl, products, overrides = {}, activeReservations = {}, storeCategories = [], config } = params;
  const def = CATALOG_FEED_CHANNELS[channelKey];
  const extra = config.extra_settings;
  const cleanBase = storeBaseUrl?.replace(/\/+$/, "") || "";
  const hierarchyIndex = storeCategories.length > 0 ? buildCategoryHierarchyIndex(storeCategories) : undefined;

  const stats: CatalogFeedStats = {
    total: products.length, exported: 0, skippedVariable: 0, skippedOutOfStock: 0,
    skippedCategory: 0, skippedUnmappedCondition: 0, skippedEan: 0, skippedNoUrl: 0, skippedInvalidPrice: 0,
  };
  const items: NormalizedFeedItem[] = [];

  for (const product of products) {
    if (product.product_type === "variable") { stats.skippedVariable += 1; continue; }

    const override = overrides[product.id];
    const availableStock = Math.max(0, (product.stock_quantity || 0) - (activeReservations[product.id] ?? 0) - (override?.safety_stock ?? 0));
    const minStock = Math.max(1, config.min_stock_threshold || 1);
    if (product.status !== "publish" || override?.publish_status === "excluded") {
      stats.skippedOutOfStock += 1;
      continue;
    }
    const isAvailable =
      override?.publish_status !== "paused" &&
      product.stock_status !== "outofstock" &&
      availableStock >= minStock;
    if (!isAvailable && !extra.emit_out_of_stock) {
      stats.skippedOutOfStock += 1;
      continue;
    }

    const attrs = product.attributes || {};
    if (!isProductInCategoryFilter(attrs, config.category_filter_mode, config.selected_categories, hierarchyIndex)) {
      stats.skippedCategory += 1;
      continue;
    }

    const rawCond = String(attrs[config.condition_attribute] ?? attrs.pa_estado ?? "").trim();
    const mappedCond = rawCond ? findCatalogConditionCaseInsensitive(extra.condition_mappings, rawCond) : null;
    if (!mappedCond) { stats.skippedUnmappedCondition += 1; continue; }

    const resolvedUrl = (product.product_url || "").trim() || (cleanBase ? `${cleanBase}/?p=${product.woo_product_id}` : "");
    if (!resolvedUrl) { stats.skippedNoUrl += 1; continue; }

    const eanResult = resolveOfferEan({
      productEan: product.ean, attributes: attrs, eanPriority: config.ean_priority, requireValidEan: config.require_valid_ean,
    });
    if (config.require_valid_ean && !eanResult.isValid) { stats.skippedEan += 1; continue; }

    // Catalog & AI feeds redirect to WooCommerce; always emit exact PVP (0% markup) to prevent price mismatch
    const markupPct = 0;
    const { regularPrice, salePrice, finalPrice } = computePrices(product, override, markupPct, config);
    if (finalPrice <= 0) { stats.skippedInvalidPrice += 1; continue; }

    const link = sanitizeUrl(buildUrlWithUtms(resolvedUrl, extra.enable_utms, {
      source: extra.utm_source || def.defaultUtmSource,
      medium: extra.utm_medium || def.defaultUtmMedium,
      campaign: extra.utm_campaign || def.defaultUtmCampaign,
    }));
    const rawTitle = (override?.custom_title || product.title || "").trim();
    const dashIdx = extra.strip_title_after_dash ? rawTitle.indexOf(" - ") : -1;
    const title = dashIdx > 0 ? rawTitle.slice(0, dashIdx).trim() : rawTitle;
    const shipCost = extra.free_shipping_threshold_eur > 0 && finalPrice >= extra.free_shipping_threshold_eur ? 0 : extra.shipping_cost_eur;
    const mainImg = sanitizeUrl(product.image_url);
    const additionalImages = (Array.isArray(product.gallery_urls) ? product.gallery_urls : [])
      .map((u) => sanitizeUrl(u))
      .filter((u) => Boolean(u) && u !== mainImg)
      .slice(0, 5);

    items.push({
      id: (product.sku || String(product.woo_product_id)).trim(),
      title: title.slice(0, 150),
      description: stripHtml(product.description || product.short_description || title).slice(0, 5000),
      link,
      imageLink: mainImg,
      additionalImages,
      regularPrice,
      salePrice,
      currency: extra.currency || "EUR",
      availability: isAvailable ? "in_stock" : "out_of_stock",
      inventoryQuantity: isAvailable ? availableStock : 0,
      condition: mappedCond.condition,
      brand: (product.brand || String(attrs.pa_marca ?? attrs.brand ?? extra.default_brand ?? "")).trim(),
      gtin: eanResult.ean || "",
      mpn: (product.sku || String(product.woo_product_id)).trim(),
      productType: formatCategoriesBreadcrumb(attrs),
      googleProductCategory: resolveGoogleProductCategory(
        attrs,
        extra.category_google_categories,
        extra.google_product_category,
        hierarchyIndex
      ),
      shippingCountry: extra.shipping_country || "ES",
      shippingPrice: shipCost.toFixed(2),
    });
    stats.exported += 1;
  }

  const baseUrl = cleanBase || "https://endtropia.com";
  const body =
    channelKey === "openai_feed"
      ? renderOpenAiJsonl(storeName, baseUrl, extra.enable_checkout, items)
      : channelKey === "meta_catalog"
      ? renderMetaCatalogXml(storeName, baseUrl, def.label, items)
      : renderCatalogRssXml(storeName, baseUrl, def.label, items);

  return { body, contentType: def.contentType, stats };
}
