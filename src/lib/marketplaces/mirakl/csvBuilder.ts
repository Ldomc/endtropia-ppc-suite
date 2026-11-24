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
  custom_price?: number | null;
  safety_stock?: number;
  publish_status?: "published" | "paused" | "excluded";
}

export interface ProductCsvError {
  productId: string;
  sku: string;
  reason: string;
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
  exportedProductIds: string[];
  productErrors: ProductCsvError[];
}

export interface ConditionResolution {
  mapped: boolean;
  stateCode: number | null;
  reason?: string;
}

/** Escapes CSV field value conforming to RFC 4180 with semicolon delimiter. */
export function escapeCsvField(val: string | number): string {
  const str = String(val);
  if (str.includes(";") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Resolves strict state-code condition mapping for Mirakl without dangerous silent fallbacks. */
export function resolveConditionStateCode(
  productAttrs: Record<string, unknown>,
  conditionAttr: string,
  mappings: Record<string, number>
): ConditionResolution {
  const rawVal = productAttrs[conditionAttr] ?? productAttrs.pa_estado ?? productAttrs.condition;
  const strKey = String(rawVal ?? "").trim();

  if (!strKey) {
    return {
      mapped: false,
      stateCode: null,
      reason: `Atributo ${conditionAttr} vacío — sincroniza catálogo o asígnalo en WooCommerce`,
    };
  }

  if (mappings[strKey] != null) {
    return { mapped: true, stateCode: mappings[strKey] };
  }

  const lower = strKey.toLowerCase();
  const ciMatch = Object.entries(mappings).find(([k]) => k.trim().toLowerCase() === lower);
  if (ciMatch) {
    return { mapped: true, stateCode: ciMatch[1] };
  }

  return {
    mapped: false,
    stateCode: null,
    reason: `Estado "${strKey}" sin mapear en PcComponentes`,
  };
}

function extractCategoryIdentifiers(productAttrs: Record<string, unknown>): string[] {
  const rawCats = productAttrs.categories;
  if (!Array.isArray(rawCats) || rawCats.length === 0) return [];
  const identifiers: string[] = [];
  for (const c of rawCats) {
    if (typeof c === "string" || typeof c === "number") {
      const s = String(c).toLowerCase().trim();
      if (s) identifiers.push(s);
    } else if (c && typeof c === "object") {
      const obj = c as { id?: number | string; slug?: string; name?: string };
      if (obj.id != null) identifiers.push(String(obj.id).toLowerCase().trim());
      if (obj.slug != null) identifiers.push(String(obj.slug).toLowerCase().trim());
      if (obj.name != null) identifiers.push(String(obj.name).toLowerCase().trim());
    }
  }
  return identifiers;
}

/**
 * Resolves category-specific commission % based on category and condition (new vs refurbished).
 * Picks the highest matching rate if a product spans multiple categories; falls back to default.
 */
export function resolveCategoryMarkupPct(
  productAttrs: Record<string, unknown>,
  stateCode: number,
  defaultMarkup: number,
  categoryMargins?: Record<string, CategoryMarginRule>
): number {
  if (!categoryMargins || Object.keys(categoryMargins).length === 0) return defaultMarkup;
  const identifiers = new Set(extractCategoryIdentifiers(productAttrs));
  if (identifiers.size === 0) return defaultMarkup;

  let highestRate: number | null = null;
  for (const [key, rule] of Object.entries(categoryMargins)) {
    if (!identifiers.has(key.trim().toLowerCase())) continue;
    const rate =
      stateCode === 11
        ? rule.rate_new
        : rule.rate_refurbished != null
        ? rule.rate_refurbished
        : rule.rate_new;
    if (highestRate === null || rate > highestRate) {
      highestRate = rate;
    }
  }

  return highestRate ?? defaultMarkup;
}

/** Evaluates whether a product matches the category filter (all vs include vs exclude). */
export function isProductInCategoryFilter(
  productAttrs: Record<string, unknown>,
  mode: "all" | "include" | "exclude" = "all",
  selectedCategories: string[] = []
): boolean {
  if (mode === "all" || !selectedCategories || selectedCategories.length === 0) return true;
  const identifiers = new Set(extractCategoryIdentifiers(productAttrs));
  if (identifiers.size === 0) return mode === "exclude";

  const hasMatch = selectedCategories.some((sel) => identifiers.has(String(sel).toLowerCase().trim()));
  return mode === "include" ? hasMatch : !hasMatch;
}

/** Builds standard Mirakl MMP Seller offer CSV. */
export function buildMiraklOfferCsv(params: BuildMiraklCsvParams): BuildMiraklCsvResult {
  const { products, overrides = {}, activeReservations = {}, config } = params;
  const header = "sku;product-id;product-id-type;price;quantity;state-code;update-delete;leadtime-to-ship\r\n";
  const rows: string[] = [];
  const exportedProductIds: string[] = [];
  const productErrors: ProductCsvError[] = [];

  let skippedVariableParents = 0;
  let skippedInvalidEan = 0;
  let skippedCategoryFilter = 0;
  let skippedUnmappedCondition = 0;
  let skippedInvalidPrice = 0;

  const categoryMargins = config.extra_settings?.category_margins as
    | Record<string, CategoryMarginRule>
    | undefined;

  for (const product of products) {
    if (product.product_type === "variable") {
      skippedVariableParents++;
      continue;
    }
    if (!isProductInCategoryFilter(product.attributes, config.category_filter_mode, config.selected_categories)) {
      skippedCategoryFilter++;
      continue;
    }

    const offerSku = product.sku || `WC-${product.woo_product_id}`;
    const eanResult = resolveOfferEan({
      productEan: product.ean,
      attributes: product.attributes,
      eanPriority: config.ean_priority,
      requireValidEan: config.require_valid_ean,
    });
    if ((!eanResult.isValid || !eanResult.ean) && config.require_valid_ean) {
      skippedInvalidEan++;
      continue;
    }

    const condRes = resolveConditionStateCode(
      product.attributes,
      config.condition_attribute,
      config.condition_mappings
    );
    if (!condRes.mapped || condRes.stateCode == null) {
      skippedUnmappedCondition++;
      productErrors.push({
        productId: product.id,
        sku: offerSku,
        reason: condRes.reason || "Estado sin mapear en PcComponentes",
      });
      continue;
    }

    const override = overrides[product.id];
    const effectiveCommission = resolveCategoryMarkupPct(
      product.attributes,
      condRes.stateCode,
      config.price_markup_pct,
      categoryMargins
    );
    const price = calculateOfferPrice({
      regularPrice: product.regular_price,
      salePrice: product.sale_price,
      priceStrategy: config.price_strategy,
      markupPct: effectiveCommission,
      roundStrategy: config.round_strategy,
      overridePrice: override?.custom_price,
    });

    if (Number(price) <= 0) {
      skippedInvalidPrice++;
      productErrors.push({
        productId: product.id,
        sku: offerSku,
        reason: "Precio calculado <= 0.00 €",
      });
      continue;
    }

    const reservations = activeReservations[product.id] || 0;
    const safetyStock = override?.safety_stock || 0;
    const availableStock = Math.max(0, product.stock_quantity - reservations - safetyStock);
    const isOff =
      override?.publish_status === "paused" ||
      override?.publish_status === "excluded" ||
      product.status !== "publish" ||
      product.stock_status === "outofstock" ||
      availableStock < config.min_stock_threshold;

    const quantity = isOff ? 0 : availableStock;
    const productId = eanResult.ean || String(product.woo_product_id);
    const leadtime = config.leadtime_to_ship || 1;

    rows.push(
      [
        escapeCsvField(offerSku),
        escapeCsvField(productId),
        "EAN",
        escapeCsvField(price),
        quantity,
        condRes.stateCode,
        "update",
        leadtime,
      ].join(";")
    );
    exportedProductIds.push(product.id);
  }

  return {
    csv: header + (rows.length > 0 ? rows.join("\r\n") + "\r\n" : ""),
    summary: {
      total_products: products.length,
      exported_offers: rows.length,
      skipped_variable_parents: skippedVariableParents,
      skipped_invalid_ean: skippedInvalidEan,
      skipped_category_filter: skippedCategoryFilter,
      skipped_unmapped_condition: skippedUnmappedCondition,
      skipped_invalid_price: skippedInvalidPrice,
      error_sample: productErrors.slice(0, 20).map((e) => ({ sku: e.sku, error: e.reason })),
    },
    rowCount: rows.length,
    exportedProductIds,
    productErrors,
  };
}
