// Endtropia Hub — Mirakl MMP Offer CSV Builder
// Formats semicolon-delimited RFC 4180 CSV with inventory safety and price rules

import type { MarketplaceConfigInput, SyncSummary } from "./types.ts";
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

  // Fallback to 11 ("Nuevo") if no mapping or empty
  return mappings.Nuevo ?? 11;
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

  for (const product of products) {
    // 1. Mirakl MMP does not accept abstract parent variable products
    if (product.product_type === "variable") {
      skippedVariableParents++;
      continue;
    }

    // 2. Resolve EAN waterfall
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

    // 3. Resolve SKU
    const offerSku = override?.custom_sku || product.sku || `WC-${product.woo_product_id}`;

    // 4. Resolve Condition / State Code
    const stateCode = resolveConditionStateCode(
      product.attributes,
      config.condition_attribute,
      config.condition_mappings
    );

    // 5. Prevent Overselling (Subtract Active Reservations and Safety Stock)
    const reservations = activeReservations[product.id] || 0;
    const safetyStock = override?.safety_stock || 0;
    const availableStock = Math.max(0, product.stock_quantity - reservations - safetyStock);

    // If below threshold or paused/draft/outofstock, publish with quantity = 0
    let quantity = availableStock;
    const isExcluded = override?.status === "paused" || override?.status === "excluded";
    const isDraft = product.status !== "publish";
    const isOutOfStock = product.stock_status === "outofstock";

    if (isExcluded || isDraft || isOutOfStock || availableStock < config.min_stock_threshold) {
      quantity = 0;
    }

    // 6. Calculate Price
    const price = calculateOfferPrice({
      regularPrice: product.regular_price,
      salePrice: product.sale_price,
      priceStrategy: config.price_strategy,
      markupPct: config.price_markup_pct,
      roundStrategy: config.round_strategy,
      overridePrice: override?.custom_price,
    });

    // 7. Format CSV row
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
  };

  return {
    csv,
    summary,
    rowCount: rows.length,
  };
}
