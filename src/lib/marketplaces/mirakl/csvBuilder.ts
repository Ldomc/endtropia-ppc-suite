// Endtropia Hub — Mirakl MMP Offer CSV Builder
// Formats semicolon-delimited RFC 4180 CSV with inventory safety, category filtering and price rules

import type { CategoryMarginRule, MarketplaceConfigInput, SyncSummary } from "./types.ts";
import { calculateOfferPrice } from "./pricing.ts";
import { resolveOfferEan } from "./eanWaterfall.ts";

export interface ProductCatalogItem {
  id: string;
  woo_product_id: number;
  sku: string | null;
  ean: string | null;
  title: string;
  product_type: "simple" | "variable" | "variation";
  regular_price: number;
  sale_price: number | null;
  stock_quantity: number;
  stock_status: "instock" | "outofstock" | "onbackorder";
  status: "publish" | "draft" | "pending" | "private";
  attributes: Record<string, unknown>;
}

export interface ChannelOverrideItem {
  product_id: string;
  custom_sku?: string | null;
  custom_price?: number | null;
  safety_stock?: number;
  status?: "active" | "paused" | "excluded";
}

export interface BuildMiraklCsvParams {
  products: ProductCatalogItem[];
  overrides?: Record<string, ChannelOverrideItem>;
  activeReservations?: Record<string, number>;
  config: MarketplaceConfigInput;
}

export interface BuildMiraklCsvResult {
  csv: string;
  summary: SyncSummary;
  rowCount: number;
}

/**
 * Escapes CSV field value conforming to RFC 4180 with semicolon delimiter.
 */
export function escapeCsvField(val: string | number): string {
  const str = String(val);
  if (str.includes(";") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Resolves the state-code condition mapping for Mirakl.
 */
export function resolveConditionStateCode(
  productAttrs: Record<string, unknown>,
  conditionAttr: string,
  mappings: Record<string, number>
): number {
  let rawVal = productAttrs[conditionAttr];
  if (rawVal == null && productAttrs.pa_estado != null) {
    rawVal = productAttrs.pa_estado;
  }
  if (rawVal == null && productAttrs.condition != null) {
    rawVal = productAttrs.condition;
  }

  const strKey = String(rawVal ?? "").trim();
  if (strKey && mappings[strKey] != null) {
    return mappings[strKey];
  }

  return mappings.Nuevo ?? 11;
}

/**
 * Resolves category-specific markup % based on product category and condition (new vs refurbished).
 * Falls back to default store markup if no rule matches.
 */
export function resolveCategoryMarkupPct(
  productAttrs: Record<string, unknown>,
  stateCode: number,
  defaultMarkup: number,
  categoryMargins?: Record<string, CategoryMarginRule>
): number {
  if (!categoryMargins || Object.keys(categoryMargins).length === 0) {
    return defaultMarkup;
  }

  const rawCats = productAttrs.categories;
  if (!Array.isArray(rawCats) || rawCats.length === 0) {
    return defaultMarkup;
  }

  for (const c of rawCats) {
    let catKey = "";
    if (typeof c === "string" || typeof c === "number") {
      catKey = String(c).trim();
    } else if (c && typeof c === "object") {
      const obj = c as { id?: number | string; slug?: string; name?: string };
      catKey = String(obj.name || obj.slug || obj.id || "").trim();
    }

    if (!catKey) continue;

    const lower = catKey.toLowerCase();
    const matchedEntry = Object.entries(categoryMargins).find(
      ([k]) => k.trim().toLowerCase() === lower
    );

    if (matchedEntry) {
      const rule = matchedEntry[1];
      // State code 11 is Brand New in Mirakl; 1, 2, 3, 4 are Refurbished
      if (stateCode === 11) {
        return rule.rate_new;
      }
      return rule.rate_refurbished != null ? rule.rate_refurbished : rule.rate_new;
    }
  }

  return defaultMarkup;
}

/**
 * Evaluates whether a product matches the category filter (all vs include vs exclude).
 */
export function isProductInCategoryFilter(
  productAttrs: Record<string, unknown>,
  mode: "all" | "include" | "exclude" = "all",
  selectedCategories: string[] = []
): boolean {
  if (mode === "all" || !selectedCategories || selectedCategories.length === 0) {
    return true;
  }

  const rawCats = productAttrs.categories;
  if (!Array.isArray(rawCats) || rawCats.length === 0) {
    return mode === "exclude";
  }

  const identifiers = new Set<string>();
  for (const c of rawCats) {
    if (typeof c === "string" || typeof c === "number") {
      identifiers.add(String(c).toLowerCase().trim());
    } else if (c && typeof c === "object") {
      const obj = c as { id?: number | string; slug?: string; name?: string };
      if (obj.id != null) identifiers.add(String(obj.id).toLowerCase().trim());
      if (obj.slug != null) identifiers.add(String(obj.slug).toLowerCase().trim());
      if (obj.name != null) identifiers.add(String(obj.name).toLowerCase().trim());
    }
  }

  const hasMatch = selectedCategories.some((sel) => identifiers.has(String(sel).toLowerCase().trim()));
  return mode === "include" ? hasMatch : !hasMatch;
}

/**
 * Builds standard Mirakl MMP Seller offer CSV.
 */
export function buildMiraklOfferCsv(params: BuildMiraklCsvParams): BuildMiraklCsvResult {
  const { products, overrides = {}, activeReservations = {}, config } = params;

  const header = "sku;product-id;product-id-type;price;quantity;state-code;update-delete;leadtime-to-ship\r\n";
  const rows: string[] = [];

  let skippedVariableParents = 0;
  let skippedInvalidEan = 0;
  let skippedCategoryFilter = 0;

  for (const product of products) {
    // 1. Mirakl MMP does not accept abstract parent variable products
    if (product.product_type === "variable") {
      skippedVariableParents++;
      continue;
    }

    // 2. Category filtering
    if (
      !isProductInCategoryFilter(
        product.attributes,
        config.category_filter_mode,
        config.selected_categories
      )
    ) {
      skippedCategoryFilter++;
      continue;
    }

    // 3. Resolve EAN waterfall
    const eanResult = resolveOfferEan({
      productEan: product.ean,
      attributes: product.attributes,
      eanPriority: config.ean_priority,
      requireValidEan: config.require_valid_ean,
    });

    if (!eanResult.isValid || !eanResult.ean) {
      if (config.require_valid_ean) {
        skippedInvalidEan++;
        continue;
      }
    }

    const productId = eanResult.ean || String(product.woo_product_id);
    const override = overrides[product.id];

    // 4. Resolve SKU
    const offerSku = override?.custom_sku || product.sku || `WC-${product.woo_product_id}`;

    // 5. Resolve Condition / State Code
    const stateCode = resolveConditionStateCode(
      product.attributes,
      config.condition_attribute,
      config.condition_mappings
    );

    // 6. Prevent Overselling (Subtract Active Reservations and Safety Stock)
    const reservations = activeReservations[product.id] || 0;
    const safetyStock = override?.safety_stock || 0;
    const availableStock = Math.max(0, product.stock_quantity - reservations - safetyStock);

    let quantity = availableStock;
    const isExcluded = override?.status === "paused" || override?.status === "excluded";
    const isDraft = product.status !== "publish";
    const isOutOfStock = product.stock_status === "outofstock";

    if (isExcluded || isDraft || isOutOfStock || availableStock < config.min_stock_threshold) {
      quantity = 0;
    }

    // 7. Calculate Price (with category-specific margin for new vs refurbished)
    const categoryMargins = config.extra_settings?.category_margins as
      | Record<string, CategoryMarginRule>
      | undefined;
    const effectiveMarkup = resolveCategoryMarkupPct(
      product.attributes,
      stateCode,
      config.price_markup_pct,
      categoryMargins
    );

    const price = calculateOfferPrice({
      regularPrice: product.regular_price,
      salePrice: product.sale_price,
      priceStrategy: config.price_strategy,
      markupPct: effectiveMarkup,
      roundStrategy: config.round_strategy,
      overridePrice: override?.custom_price,
    });

    // 8. Format CSV row
    const leadtime = config.leadtime_to_ship || 1;
    const row = [
      escapeCsvField(offerSku),
      escapeCsvField(productId),
      "EAN",
      escapeCsvField(price),
      quantity,
      stateCode,
      "update",
      leadtime,
    ].join(";");

    rows.push(row);
  }

  const csv = header + (rows.length > 0 ? rows.join("\r\n") + "\r\n" : "");

  const summary: SyncSummary = {
    total_products: products.length,
    exported_offers: rows.length,
    skipped_variable_parents: skippedVariableParents,
    skipped_invalid_ean: skippedInvalidEan,
    skipped_category_filter: skippedCategoryFilter,
  };

  return {
    csv,
    summary,
    rowCount: rows.length,
  };
}
