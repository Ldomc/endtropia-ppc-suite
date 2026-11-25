// Endtropia Hub — Idealo XML Feed Builder
// Generates UTF-8 XML matching Idealo's expected <products><product> schema

import { resolveOfferEan } from "../mirakl/eanWaterfall.ts";
import {
  buildCategoryHierarchyIndex,
  getProductCategoryLayers,
  type CategoryHierarchyIndex,
  type StoreCategoryNode,
} from "../mirakl/categoryTree.ts";
import {
  DEFAULT_IDEALO_CONDITION_MAPPINGS,
  type IdealoConditionRule,
  type IdealoConfigInput,
  type IdealoFeedStats,
} from "./types.ts";

export interface IdealoProductItem {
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
  product_type: "simple" | "variable" | "variation";
  regular_price: number;
  sale_price: number | null;
  stock_quantity: number;
  stock_status: "instock" | "outofstock" | "onbackorder";
  status: "publish" | "draft" | "pending" | "private";
  attributes: Record<string, unknown>;
}

export interface IdealoChannelOverride {
  product_id: string;
  custom_title?: string | null;
  custom_price?: number | null;
  safety_stock?: number;
  publish_status?: "published" | "paused" | "excluded";
}

export interface BuildIdealoXmlParams {
  storeSlug: string;
  appBaseUrl: string;
  storeBaseUrl?: string | null;
  products: IdealoProductItem[];
  overrides?: Record<string, IdealoChannelOverride>;
  activeReservations?: Record<string, number>;
  storeCategories?: StoreCategoryNode[];
  config: IdealoConfigInput;
}

export interface BuildIdealoXmlResult {
  xml: string;
  stats: IdealoFeedStats;
}

export function escapeXml(raw: unknown): string {
  return String(raw ?? "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function sanitizeIdealoUrl(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.replace(/\0/g, "").replace(/\\/g, "/").replace(/;/g, "").replace(/%2F/gi, "/").trim();
}

export function formatIdealoTitle(rawTitle: string, stripAfterDash: boolean): string {
  const clean = rawTitle.trim();
  if (!stripAfterDash) return clean;
  const idx = clean.indexOf(" - ");
  return idx > 0 ? clean.slice(0, idx).trim() : clean;
}

export function stripHtml(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
}

function isProductInCategoryFilter(
  attrs: Record<string, unknown>,
  mode: "all" | "include" | "exclude",
  selectedCategories: string[],
  hierarchyIndex?: CategoryHierarchyIndex
): boolean {
  if (mode === "all" || selectedCategories.length === 0) return true;
  const layers = getProductCategoryLayers(attrs, hierarchyIndex);
  const allIdentifiers = new Set<string>();
  for (const layer of layers) {
    for (const id of layer) allIdentifiers.add(id);
  }
  const normalizedSelected = selectedCategories.map((c) => c.toLowerCase().trim()).filter(Boolean);
  const matched = normalizedSelected.some((sel) => allIdentifiers.has(sel));
  return mode === "include" ? matched : !matched;
}

function formatCategoryPath(attrs: Record<string, unknown>): string {
  const rawCats = attrs.categories;
  if (!Array.isArray(rawCats) || rawCats.length === 0) return "";
  const names = rawCats
    .map((c) => {
      if (typeof c === "string") return c.trim();
      if (c && typeof c === "object" && "name" in c) return String((c as { name?: unknown }).name ?? "").trim();
      return "";
    })
    .filter(Boolean);
  return names.slice(-2).join(" > ");
}

function resolveIdealoCondition(
  attrs: Record<string, unknown>,
  conditionAttr: string,
  mappings: Record<string, IdealoConditionRule>
): IdealoConditionRule {
  const rawVal = attrs[conditionAttr] ?? attrs.pa_estado ?? attrs.condition;
  const key = String(rawVal ?? "").trim();
  const fallback: IdealoConditionRule = { conditionType: "NEW", condition: "", exclude: false, stripTitleAfterDash: false };
  if (!key) return fallback;

  const activeMap = Object.keys(mappings).length > 0 ? mappings : DEFAULT_IDEALO_CONDITION_MAPPINGS;
  const exact = activeMap[key];
  if (exact) return exact;

  const lower = key.toLowerCase();
  const ciMatch = Object.entries(activeMap).find(([k]) => k.trim().toLowerCase() === lower);
  if (ciMatch) return ciMatch[1];

  return fallback;
}

function formatShippingCost(finalPrice: number, threshold: number, shippingCost: number): string {
  if (finalPrice >= threshold) return "0";
  return Number.isInteger(shippingCost) ? String(shippingCost) : shippingCost.toFixed(2);
}

function buildDirectLinkWithUtms(
  rawUrl: string,
  utm: { source: string; medium: string; campaign: string }
): string {
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.set("utm_source", utm.source);
    parsed.searchParams.set("utm_medium", utm.medium);
    parsed.searchParams.set("utm_campaign", utm.campaign);
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export function buildIdealoXmlFeed(params: BuildIdealoXmlParams): BuildIdealoXmlResult {
  const {
    storeSlug,
    appBaseUrl,
    storeBaseUrl,
    products,
    overrides = {},
    activeReservations = {},
    storeCategories = [],
    config,
  } = params;

  const extra = config.extra_settings;
  const cleanAppBase = appBaseUrl.replace(/\/+$/, "");
  const cleanStoreBase = storeBaseUrl?.replace(/\/+$/, "") || "";
  const hierarchyIndex = storeCategories.length > 0 ? buildCategoryHierarchyIndex(storeCategories) : undefined;

  const stats: IdealoFeedStats = {
    total: products.length, exported: 0, skippedVariable: 0, skippedOutOfStock: 0,
    skippedCategory: 0, skippedExcludedCondition: 0, skippedEan: 0, skippedNoUrl: 0, skippedInvalidPrice: 0,
  };

  const productXmlBlocks: string[] = [];

  for (const product of products) {
    if (product.product_type === "variable") {
      stats.skippedVariable += 1;
      continue;
    }

    const override = overrides[product.id];
    if (product.status !== "publish" || override?.publish_status === "excluded" || override?.publish_status === "paused") {
      stats.skippedOutOfStock += 1;
      continue;
    }

    const reserved = activeReservations[product.id] ?? 0;
    const safetyStock = override?.safety_stock ?? 0;
    const availableStock = Math.max(0, (product.stock_quantity || 0) - reserved - safetyStock);
    const minStock = Math.max(1, config.min_stock_threshold || 1);

    if (product.stock_status === "outofstock" || availableStock < minStock) {
      stats.skippedOutOfStock += 1;
      continue;
    }

    const attrs = product.attributes || {};
    if (!isProductInCategoryFilter(attrs, config.category_filter_mode, config.selected_categories, hierarchyIndex)) {
      stats.skippedCategory += 1;
      continue;
    }

    const fallbackUrl = cleanStoreBase ? `${cleanStoreBase}/?p=${product.woo_product_id}` : "";
    const resolvedProductUrl = (product.product_url || "").trim() || fallbackUrl;
    if (!resolvedProductUrl) {
      stats.skippedNoUrl += 1;
      continue;
    }

    const eanResult = resolveOfferEan({
      productEan: product.ean,
      attributes: attrs,
      eanPriority: config.ean_priority,
      requireValidEan: config.require_valid_ean,
    });
    if (config.require_valid_ean && !eanResult.isValid) {
      stats.skippedEan += 1;
      continue;
    }

    const regularNum = Number(override?.custom_price ?? product.regular_price) || 0;
    const saleNum = override?.custom_price != null ? null : product.sale_price != null ? Number(product.sale_price) : null;
    const effectiveSale = saleNum != null && saleNum > 0 && saleNum < regularNum ? saleNum : null;
    const finalPrice = effectiveSale ?? regularNum;

    if (finalPrice <= 0) {
      stats.skippedInvalidPrice += 1;
      continue;
    }

    const conditionRule = resolveIdealoCondition(attrs, config.condition_attribute, extra.condition_mappings_idealo);
    if (conditionRule.exclude) {
      stats.skippedExcludedCondition += 1;
      continue;
    }

    const link = sanitizeIdealoUrl(
      extra.use_click_tracker
        ? `${cleanAppBase}/c/idealo/${encodeURIComponent(storeSlug)}/${encodeURIComponent(product.id)}`
        : buildDirectLinkWithUtms(resolvedProductUrl, {
            source: extra.utm_source,
            medium: extra.utm_medium,
            campaign: extra.utm_campaign,
          })
    );

    const deliveryCosts = formatShippingCost(finalPrice, extra.free_shipping_threshold_eur, extra.shipping_cost_eur);
    const shouldStripDash = Boolean(extra.strip_title_after_dash || conditionRule.stripTitleAfterDash);
    const title = formatIdealoTitle(override?.custom_title || product.title || "", shouldStripDash);
    const description = stripHtml(product.description || product.short_description);
    const categoriesPath = formatCategoryPath(attrs);
    const brand = (product.brand || String(attrs.pa_marca ?? attrs.brand ?? "")).trim();
    const mpn = (product.sku || String(product.woo_product_id)).trim();

    productXmlBlocks.push(
      [
        "  <product>",
        `    <id>${escapeXml(product.woo_product_id)}</id>`,
        `    <title>${escapeXml(title)}</title>`,
        `    <description>${escapeXml(description)}</description>`,
        `    <link>${escapeXml(link)}</link>`,
        `    <image_link>${escapeXml(sanitizeIdealoUrl(product.image_url))}</image_link>`,
        `    <price>${escapeXml(`${regularNum.toFixed(2)} EUR`)}</price>`,
        `    <sales_price>${escapeXml(effectiveSale != null ? effectiveSale.toFixed(2) : "")}</sales_price>`,
        `    <categories>${escapeXml(categoriesPath)}</categories>`,
        `    <brand>${escapeXml(brand)}</brand>`,
        `    <condition>${escapeXml(conditionRule.condition)}</condition>`,
        `    <conditionType>${escapeXml(conditionRule.conditionType)}</conditionType>`,
        "    <availability>in stock</availability>",
        `    <Ean>${escapeXml(eanResult.ean || "")}</Ean>`,
        `    <Ean_2>${escapeXml(product.ean || "")}</Ean_2>`,
        `    <mpn>${escapeXml(mpn)}</mpn>`,
        `    <stock>${availableStock}</stock>`,
        `    <deliveryTime>${escapeXml(extra.delivery_time)}</deliveryTime>`,
        `    <deliveryCosts>${escapeXml(deliveryCosts)}</deliveryCosts>`,
        "  </product>",
      ].join("\n")
    );
    stats.exported += 1;
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<products>",
    ...productXmlBlocks,
    "</products>",
  ].join("\n");

  return { xml, stats };
}
