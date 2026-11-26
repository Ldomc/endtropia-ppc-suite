// Endtropia Hub — KuantoKusta XML Feed Builder
// Generates UTF-8 <products><product> XML using net commission gross-up, strict condition mapping and EAN waterfall

import { calculateOfferPrice } from "../mirakl/pricing.ts";
import { resolveOfferEan } from "../mirakl/eanWaterfall.ts";
import { buildCategoryHierarchyIndex, type StoreCategoryNode } from "../mirakl/categoryTree.ts";
import { isProductInCategoryFilter, resolveCategoryMarkupPct } from "../mirakl/csvBuilder.ts";
import {
  computeEffectiveKuantoKustaPct,
  findKkConditionRuleCaseInsensitive,
  parseKuantoKustaFeedFilename,
  type KuantoKustaConditionRule,
  type KuantoKustaConfigInput,
  type KuantoKustaFeedStats,
} from "./types.ts";

export { parseKuantoKustaFeedFilename };

export interface KuantoKustaProductItem {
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

export interface KuantoKustaChannelOverride {
  product_id: string;
  custom_title?: string | null;
  custom_price?: number | null;
  safety_stock?: number;
  publish_status?: "published" | "paused" | "excluded";
}

export interface BuildKuantoKustaXmlParams {
  storeBaseUrl?: string | null;
  products: KuantoKustaProductItem[];
  overrides?: Record<string, KuantoKustaChannelOverride>;
  activeReservations?: Record<string, number>;
  storeCategories?: StoreCategoryNode[];
  config: KuantoKustaConfigInput;
}

export interface BuildKuantoKustaXmlResult {
  xml: string;
  stats: KuantoKustaFeedStats;
}

const CONDITION_CATEGORY_WORDS = [
  "usado", "usada", "nuevo", "nueva", "excelente", "bueno", "buena",
  "premium", "seminuevo", "reacondicionado", "grado", "chollo", "sin-categorizar",
];

export function escapeXml(raw: unknown): string {
  return String(raw ?? "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

const stripHtml = (raw?: string | null): string =>
  raw ? raw.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim() : "";

const sanitizeUrl = (raw?: string | null): string =>
  raw ? raw.replace(/\0/g, "").replace(/\\/g, "/").replace(/;/g, "").replace(/%2F/gi, "/").trim() : "";

function formatTitle(rawTitle: string, stripAfterDash: boolean): string {
  const clean = rawTitle.trim();
  if (!stripAfterDash) return clean;
  const idx = clean.indexOf(" - ");
  return idx > 0 ? clean.slice(0, idx).trim() : clean;
}

function buildLinkWithUtms(rawUrl: string, utm: { source: string; medium: string; campaign: string }): string {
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

function extractCategoryPairs(attrs: Record<string, unknown>): Array<{ name: string; slug: string }> {
  if (!Array.isArray(attrs.categories)) return [];
  const list: Array<{ name: string; slug: string }> = [];
  for (const c of attrs.categories) {
    if (typeof c === "string" && c.trim()) {
      list.push({ name: c.trim(), slug: c.trim().toLowerCase() });
    } else if (c && typeof c === "object") {
      const obj = c as { name?: unknown; slug?: unknown };
      const name = String(obj.name ?? "").trim();
      if (name) list.push({ name, slug: String(obj.slug ?? name).trim().toLowerCase() });
    }
  }
  return list;
}

function formatKuantoKustaFamily(cats: Array<{ name: string; slug: string }>, defaultFamily: string): string {
  const cleanDefault = defaultFamily.trim();
  const defaultLower = cleanDefault.toLowerCase();
  const specific = cats.find(
    (c) =>
      c.slug !== defaultLower &&
      c.name.toLowerCase() !== defaultLower &&
      !CONDITION_CATEGORY_WORDS.some((w) => c.slug.includes(w))
  );
  if (specific) return cleanDefault ? `${cleanDefault}/${specific.name}` : specific.name;
  return cleanDefault || cats[0]?.name || "";
}

function resolveConditionRule(
  attrs: Record<string, unknown>,
  conditionAttr: string,
  mappings: Record<string, KuantoKustaConditionRule>
): KuantoKustaConditionRule | null {
  const key = String(attrs[conditionAttr] ?? attrs.pa_estado ?? attrs.condition ?? "").trim();
  if (!key) return null;
  return findKkConditionRuleCaseInsensitive(mappings, key)?.rule ?? null;
}

function computeOfferPrices(
  product: KuantoKustaProductItem,
  override: KuantoKustaChannelOverride | undefined,
  effectiveCommissionPct: number,
  config: KuantoKustaConfigInput
): { regularPublished: string; salePublished: string; finalPrice: number } {
  if (override?.custom_price != null && override.custom_price > 0) {
    return { regularPublished: override.custom_price.toFixed(2), salePublished: "", finalPrice: override.custom_price };
  }
  const regularPublished = calculateOfferPrice({
    regularPrice: Number(product.regular_price) || 0,
    priceStrategy: "regular_only",
    markupPct: effectiveCommissionPct,
    roundStrategy: config.round_strategy,
  });
  let salePublished = "";
  const rawSale = product.sale_price != null ? Number(product.sale_price) : null;
  if (config.price_strategy !== "regular_only" && rawSale != null && rawSale > 0 && rawSale < (Number(product.regular_price) || 0)) {
    const candidateSale = calculateOfferPrice({
      regularPrice: rawSale,
      priceStrategy: "regular_only",
      markupPct: effectiveCommissionPct,
      roundStrategy: config.round_strategy,
    });
    if (Number(candidateSale) > 0 && Number(candidateSale) < Number(regularPublished)) {
      salePublished = candidateSale;
    }
  }
  return { regularPublished, salePublished, finalPrice: salePublished ? Number(salePublished) : Number(regularPublished) };
}

export function buildKuantoKustaXmlFeed(params: BuildKuantoKustaXmlParams): BuildKuantoKustaXmlResult {
  const { storeBaseUrl, products, overrides = {}, activeReservations = {}, storeCategories = [], config } = params;
  const extra = config.extra_settings;
  const cleanStoreBase = storeBaseUrl?.replace(/\/+$/, "") || "";
  const hierarchyIndex = storeCategories.length > 0 ? buildCategoryHierarchyIndex(storeCategories) : undefined;

  const stats: KuantoKustaFeedStats = {
    total: products.length, exported: 0, skippedVariable: 0, skippedOutOfStock: 0,
    skippedCategory: 0, skippedUnmappedCondition: 0, skippedExcludedCondition: 0,
    skippedEan: 0, skippedNoUrl: 0, skippedInvalidPrice: 0,
  };
  const blocks: string[] = [];

  for (const product of products) {
    if (product.product_type === "variable") { stats.skippedVariable += 1; continue; }

    const override = overrides[product.id];
    const availableStock = Math.max(0, (product.stock_quantity || 0) - (activeReservations[product.id] ?? 0) - (override?.safety_stock ?? 0));
    const minStock = Math.max(1, config.min_stock_threshold || 1);
    if (
      product.status !== "publish" ||
      override?.publish_status === "excluded" ||
      override?.publish_status === "paused" ||
      product.stock_status === "outofstock" ||
      availableStock < minStock
    ) {
      stats.skippedOutOfStock += 1;
      continue;
    }

    const attrs = product.attributes || {};
    if (!isProductInCategoryFilter(attrs, config.category_filter_mode, config.selected_categories, hierarchyIndex)) {
      stats.skippedCategory += 1;
      continue;
    }

    const conditionRule = resolveConditionRule(attrs, config.condition_attribute, extra.condition_mappings_kk);
    if (!conditionRule) { stats.skippedUnmappedCondition += 1; continue; }
    if (conditionRule.exclude) { stats.skippedExcludedCondition += 1; continue; }

    const resolvedUrl = (product.product_url || "").trim() || (cleanStoreBase ? `${cleanStoreBase}/?p=${product.woo_product_id}` : "");
    if (!resolvedUrl) { stats.skippedNoUrl += 1; continue; }

    const eanResult = resolveOfferEan({
      productEan: product.ean, attributes: attrs, eanPriority: config.ean_priority, requireValidEan: config.require_valid_ean,
    });
    if (config.require_valid_ean && !eanResult.isValid) { stats.skippedEan += 1; continue; }

    const basePct = resolveCategoryMarkupPct(attrs, conditionRule.is_new ? 11 : 1, config.price_markup_pct, extra.category_margins, hierarchyIndex);
    const effectivePct = computeEffectiveKuantoKustaPct(basePct, extra.include_bnpl, extra.commission_vat_pct);
    const { regularPublished, salePublished, finalPrice } = computeOfferPrices(product, override, effectivePct, config);
    if (finalPrice <= 0) { stats.skippedInvalidPrice += 1; continue; }

    const link = sanitizeUrl(buildLinkWithUtms(resolvedUrl, { source: extra.utm_source, medium: extra.utm_medium, campaign: extra.utm_campaign }));
    const deliveryCosts = extra.free_shipping_threshold_eur > 0 && finalPrice >= extra.free_shipping_threshold_eur
      ? "0"
      : Number.isInteger(extra.shipping_cost_eur) ? String(extra.shipping_cost_eur) : extra.shipping_cost_eur.toFixed(2);
    const cats = extractCategoryPairs(attrs);
    const title = formatTitle(override?.custom_title || product.title || "", Boolean(extra.strip_title_after_dash || conditionRule.stripTitleAfterDash));
    const brand = (product.brand || String(attrs.pa_marca ?? attrs.brand ?? "")).trim();
    const mpn = (product.sku || String(product.woo_product_id)).trim();

    blocks.push([
      "  <product>",
      `    <id>${escapeXml(`${product.woo_product_id}${extra.id_suffix}`)}</id>`,
      `    <title>${escapeXml(title)}</title>`,
      `    <description>${escapeXml(stripHtml(product.description || product.short_description))}</description>`,
      `    <link>${escapeXml(link)}</link>`,
      `    <image_link>${escapeXml(sanitizeUrl(product.image_url))}</image_link>`,
      `    <price>${escapeXml(`${regularPublished} EUR`)}</price>`,
      `    <sales_price>${escapeXml(salePublished)}</sales_price>`,
      `    <categories>${escapeXml(cats.map((c) => c.name).slice(-2).join(" > "))}</categories>`,
      `    <family>${escapeXml(formatKuantoKustaFamily(cats, extra.default_family))}</family>`,
      `    <brand>${escapeXml(brand)}</brand>`,
      `    <condition>${escapeXml(conditionRule.condition)}</condition>`,
      "    <availability>in stock</availability>",
      `    <Ean>${escapeXml(eanResult.ean || "")}</Ean>`,
      `    <mpn>${escapeXml(mpn)}</mpn>`,
      `    <stock>${availableStock}</stock>`,
      `    <deliveryTime>${escapeXml(extra.delivery_time)}</deliveryTime>`,
      `    <deliveryCosts>${escapeXml(deliveryCosts)}</deliveryCosts>`,
      "  </product>",
    ].join("\n"));
    stats.exported += 1;
  }

  return {
    xml: ['<?xml version="1.0" encoding="UTF-8"?>', "<products>", ...blocks, "</products>"].join("\n"),
    stats,
  };
}
