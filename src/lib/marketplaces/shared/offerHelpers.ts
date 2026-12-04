// Endtropia Hub — Shared Marketplace Offer Helpers
// Shared RFC 4180 escaping, condition mapping, hierarchical category rules, VAT and dual-strike pricing

import {
  calculateOfferPrice,
  type CategoryMarginRule,
  type PriceStrategy,
  type RoundStrategy,
} from "./pricing.ts";
import { getProductCategoryLayers, type CategoryHierarchyIndex } from "./categoryTree.ts";

export interface ConditionResolution {
  mapped: boolean;
  stateCode: number | null;
  reason?: string;
}

export interface MiraklPricingResolution {
  price: string;
  discountPrice: string;
}

/** Escapes CSV field value conforming to RFC 4180 with semicolon delimiter. */
export function escapeCsvField(val: string | number): string {
  const str = String(val);
  if (str.includes(";") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Case-insensitive lookup for a store condition term inside Mirakl condition_mappings. */
export function findMiraklConditionMapping(
  mappings: Record<string, number>,
  term: string
): { key: string; code: number } | null {
  if (mappings[term] != null) return { key: term, code: mappings[term] };
  const lower = term.trim().toLowerCase();
  if (!lower) return null;
  const ciMatch = Object.entries(mappings).find(([k]) => k.trim().toLowerCase() === lower);
  return ciMatch ? { key: ciMatch[0], code: ciMatch[1] } : null;
}

/** Resolves strict state-code condition mapping for marketplaces without dangerous silent fallbacks. */
export function resolveConditionStateCode(
  productAttrs: Record<string, unknown>,
  conditionAttr: string,
  mappings: Record<string, number>,
  channelLabel = "PcComponentes"
): ConditionResolution {
  const rawVal = productAttrs[conditionAttr] ?? productAttrs.pa_estado;
  const strKey = String(rawVal ?? "").trim();

  if (!strKey) {
    return {
      mapped: false,
      stateCode: null,
      reason: `Atributo ${conditionAttr} vacío — sincroniza catálogo o asígnalo en WooCommerce`,
    };
  }

  const found = findMiraklConditionMapping(mappings, strKey);
  if (found) {
    return { mapped: true, stateCode: found.code };
  }

  return {
    mapped: false,
    stateCode: null,
    reason: `Estado "${strKey}" sin mapear en ${channelLabel}`,
  };
}

/**
 * Resolves category-specific commission % with hierarchical specificity:
 * leaf/child rules take priority over parent/ancestor rules. Falls back to default.
 */
export function resolveCategoryMarkupPct(
  productAttrs: Record<string, unknown>,
  stateCode: number,
  defaultMarkup: number,
  categoryMargins?: Record<string, CategoryMarginRule>,
  hierarchyIndex?: CategoryHierarchyIndex
): number {
  if (!categoryMargins || Object.keys(categoryMargins).length === 0) return defaultMarkup;
  const layers = getProductCategoryLayers(productAttrs, hierarchyIndex);
  if (layers.length === 0) return defaultMarkup;

  for (const layerIdentifiers of layers) {
    let highestAtDepth: number | null = null;
    for (const [key, rule] of Object.entries(categoryMargins)) {
      if (!layerIdentifiers.has(key.trim().toLowerCase())) continue;
      const rate =
        stateCode === 11
          ? rule.rate_new
          : rule.rate_refurbished != null
          ? rule.rate_refurbished
          : rule.rate_new;
      if (highestAtDepth === null || rate > highestAtDepth) {
        highestAtDepth = rate;
      }
    }
    if (highestAtDepth !== null) return highestAtDepth;
  }

  return defaultMarkup;
}

/** Evaluates whether a product (including parent category inheritance) matches the category filter. */
export function isProductInCategoryFilter(
  productAttrs: Record<string, unknown>,
  mode: "all" | "include" | "exclude" = "all",
  selectedCategories: string[] = [],
  hierarchyIndex?: CategoryHierarchyIndex
): boolean {
  if (mode === "all" || !selectedCategories || selectedCategories.length === 0) return true;
  const layers = getProductCategoryLayers(productAttrs, hierarchyIndex);
  if (layers.length === 0) return mode === "exclude";

  const allIdentifiers = new Set<string>();
  for (const layer of layers) {
    for (const id of layer) allIdentifiers.add(id);
  }

  const hasMatch = selectedCategories.some((sel) =>
    allIdentifiers.has(String(sel).trim().toLowerCase())
  );
  return mode === "include" ? hasMatch : !hasMatch;
}

/** Resolves Mirakl VAT type ("0" for REBU, or configured standard rate such as "21" / "23"). */
export function resolveMiraklVatRate(
  vatType?: string | null,
  productAttrs?: Record<string, unknown>,
  defaultStandardVat = "21"
): string {
  const rawVat = String(vatType ?? "").trim().toLowerCase();
  if (rawVat === "0" || rawVat === "rebu" || rawVat === "exempt") return "0";
  if (/^\d{1,2}(?:\.\d{1,2})?$/.test(rawVat) && Number(rawVat) <= 35) return rawVat;

  const regimen = String(productAttrs?.pa_regimen ?? productAttrs?.regimen ?? "")
    .trim()
    .toLowerCase();
  if (regimen === "rebu") return "0";

  const cleanDefault = String(defaultStandardVat ?? "21").trim();
  return /^\d{1,2}(?:\.\d{1,2})?$/.test(cleanDefault) && Number(cleanDefault) <= 35
    ? cleanDefault
    : "21";
}

/** Resolves Spanish digital levy (canon) from product attr -> category hierarchy -> channel default. */
export function resolveMiraklCanon(params: {
  productAttrs: Record<string, unknown>;
  stateCode: number;
  defaultCanonEur?: number;
  canonNewOnly?: boolean;
  categoryMargins?: Record<string, CategoryMarginRule>;
  hierarchyIndex?: CategoryHierarchyIndex;
}): string {
  const {
    productAttrs,
    stateCode,
    defaultCanonEur = 0,
    canonNewOnly = true,
    categoryMargins,
    hierarchyIndex,
  } = params;

  if (canonNewOnly && stateCode !== 11) return "0";

  const attrRaw = productAttrs.canon ?? productAttrs.pa_canon;
  if (attrRaw != null && String(attrRaw).trim() !== "") {
    const attrNum = Number(String(attrRaw).replace(",", "."));
    if (Number.isFinite(attrNum) && attrNum >= 0) {
      return attrNum === 0 ? "0" : attrNum.toFixed(2);
    }
  }

  if (categoryMargins && Object.keys(categoryMargins).length > 0) {
    const layers = getProductCategoryLayers(productAttrs, hierarchyIndex);
    for (const layerIdentifiers of layers) {
      let matchedCanon: number | null = null;
      for (const [key, rule] of Object.entries(categoryMargins)) {
        if (!layerIdentifiers.has(key.trim().toLowerCase())) continue;
        if (rule.canon_eur == null || !Number.isFinite(rule.canon_eur) || rule.canon_eur < 0) continue;
        if (matchedCanon === null || rule.canon_eur > matchedCanon) {
          matchedCanon = rule.canon_eur;
        }
      }
      if (matchedCanon !== null) {
        return matchedCanon === 0 ? "0" : matchedCanon.toFixed(2);
      }
    }
  }

  const safeDefault = Number.isFinite(defaultCanonEur) && defaultCanonEur >= 0 ? defaultCanonEur : 0;
  return safeDefault === 0 ? "0" : safeDefault.toFixed(2);
}

/**
 * Computes single or dual-strike (price + discount-price) offer values.
 * Guarantees discount-price is strictly lower than price to prevent Mirakl rejections.
 */
export function resolveMiraklOfferPricing(params: {
  regularPrice: number;
  salePrice: number | null;
  priceStrategy: PriceStrategy;
  markupPct: number;
  roundStrategy: RoundStrategy;
  overridePrice?: number | null;
  supportsDualStrike: boolean;
}): MiraklPricingResolution {
  const {
    regularPrice,
    salePrice,
    priceStrategy,
    markupPct,
    roundStrategy,
    overridePrice,
    supportsDualStrike,
  } = params;

  const hasOverride =
    overridePrice != null && overridePrice > 0 && !Number.isNaN(overridePrice);
  const hasActiveSale =
    !hasOverride &&
    salePrice != null &&
    salePrice > 0 &&
    !Number.isNaN(salePrice) &&
    regularPrice > 0 &&
    salePrice < regularPrice;

  if (supportsDualStrike && priceStrategy === "dual_strike") {
    const regularOffer = calculateOfferPrice({
      regularPrice,
      salePrice: null,
      priceStrategy: "regular_only",
      markupPct,
      roundStrategy,
      overridePrice,
    });

    if (!hasActiveSale) {
      return { price: regularOffer, discountPrice: "" };
    }

    const saleOffer = calculateOfferPrice({
      regularPrice: salePrice,
      salePrice: null,
      priceStrategy: "regular_only",
      markupPct,
      roundStrategy,
    });

    if (Number(saleOffer) > 0 && Number(saleOffer) < Number(regularOffer)) {
      return { price: regularOffer, discountPrice: saleOffer };
    }

    return {
      price: Number(saleOffer) > 0 ? saleOffer : regularOffer,
      discountPrice: "",
    };
  }

  const singlePrice = calculateOfferPrice({
    regularPrice,
    salePrice,
    priceStrategy,
    markupPct,
    roundStrategy,
    overridePrice,
  });
  return { price: singlePrice, discountPrice: "" };
}
