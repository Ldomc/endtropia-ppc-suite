// Endtropia Hub — Mirakl MMP Offer CSV Builder
// Formats semicolon-delimited RFC 4180 CSV with inventory safety, category filtering and price rules

import type { MiraklCsvProfile } from "../registry.ts";
import {
  resolveMiraklCanonConfig,
  resolveMiraklCsvProfile,
  resolveMiraklDefaultVatRate,
  type CategoryMarginRule,
  type MarketplaceConfigInput,
  type SyncSummary,
} from "./types.ts";
import { resolveOfferEan } from "./eanWaterfall.ts";
import { buildCategoryHierarchyIndex, type StoreCategoryNode } from "./categoryTree.ts";
import { formatMiraklCsvRow, getMiraklCsvHeader } from "./csvProfiles.ts";
import {
  escapeCsvField,
  isProductInCategoryFilter,
  resolveCategoryMarkupPct,
  resolveConditionStateCode,
  resolveMiraklCanon,
  resolveMiraklOfferPricing,
  resolveMiraklVatRate,
  type ConditionResolution,
} from "./offerHelpers.ts";

export {
  escapeCsvField,
  isProductInCategoryFilter,
  resolveCategoryMarkupPct,
  resolveConditionStateCode,
  resolveMiraklCanon,
  resolveMiraklOfferPricing,
  resolveMiraklVatRate,
  type ConditionResolution,
};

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
  vat_type?: string | null;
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
  storeCategories?: StoreCategoryNode[];
  channelLabel?: string;
  csvProfile?: MiraklCsvProfile;
  defaultStrikePriceType?: string;
}

export interface BuildMiraklCsvResult {
  csv: string;
  summary: SyncSummary;
  rowCount: number;
  exportedProductIds: string[];
  productErrors: ProductCsvError[];
}

/** Builds Mirakl MMP Seller offer CSV (standard 8-col, mediamarkt 11/12-col, or es_fiscal 10-col). */
export function buildMiraklOfferCsv(params: BuildMiraklCsvParams): BuildMiraklCsvResult {
  const {
    products,
    overrides = {},
    activeReservations = {},
    config,
    storeCategories = [],
    channelLabel = "PcComponentes",
    csvProfile = "standard",
    defaultStrikePriceType = "lowest-prior-price-according-to-state-law",
  } = params;

  const hierarchyIndex =
    storeCategories.length > 0 ? buildCategoryHierarchyIndex(storeCategories) : undefined;
  const effectiveCsvProfile = resolveMiraklCsvProfile(csvProfile, config.extra_settings);
  const isMediaMarkt = effectiveCsvProfile === "mediamarkt";
  const includeDiscountColumn = isMediaMarkt && config.price_strategy === "dual_strike";
  const header = getMiraklCsvHeader(effectiveCsvProfile, includeDiscountColumn);

  const configuredStrikeType = String(
    config.extra_settings?.strike_price_type ?? defaultStrikePriceType
  ).trim();
  const strikePriceType = configuredStrikeType || defaultStrikePriceType;
  const defaultVatRate = resolveMiraklDefaultVatRate(config.extra_settings);
  const { defaultCanonEur, canonNewOnly } = resolveMiraklCanonConfig(config.extra_settings);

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
    if (
      !isProductInCategoryFilter(
        product.attributes,
        config.category_filter_mode,
        config.selected_categories,
        hierarchyIndex
      )
    ) {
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
      config.condition_mappings,
      channelLabel
    );
    if (!condRes.mapped || condRes.stateCode == null) {
      skippedUnmappedCondition++;
      if (product.status === "publish" && product.stock_quantity > 0) {
        productErrors.push({
          productId: product.id,
          sku: offerSku,
          reason: condRes.reason || `Estado sin mapear en ${channelLabel}`,
        });
      }
      continue;
    }

    const override = overrides[product.id];
    const effectiveCommission = resolveCategoryMarkupPct(
      product.attributes,
      condRes.stateCode,
      config.price_markup_pct,
      categoryMargins,
      hierarchyIndex
    );
    const { price, discountPrice } = resolveMiraklOfferPricing({
      regularPrice: product.regular_price,
      salePrice: product.sale_price,
      priceStrategy: config.price_strategy,
      markupPct: effectiveCommission,
      roundStrategy: config.round_strategy,
      overridePrice: override?.custom_price,
      supportsDualStrike: isMediaMarkt,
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
    const isStandardProfile = effectiveCsvProfile === "standard";
    const canon = isStandardProfile
      ? "0"
      : resolveMiraklCanon({
          productAttrs: product.attributes,
          stateCode: condRes.stateCode,
          defaultCanonEur,
          canonNewOnly,
          categoryMargins,
          hierarchyIndex,
        });
    const tipoIva = isStandardProfile
      ? "21"
      : resolveMiraklVatRate(product.vat_type, product.attributes, defaultVatRate);

    rows.push(
      formatMiraklCsvRow({
        csvProfile: effectiveCsvProfile,
        includeDiscountColumn,
        offerSku,
        productId,
        price,
        discountPrice,
        quantity,
        stateCode: condRes.stateCode,
        leadtime,
        canon,
        tipoIva,
        strikePriceType,
      })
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
