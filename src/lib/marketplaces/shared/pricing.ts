// Endtropia Hub — Pricing & Margin Engine for Marketplaces
// Supports strategy selection, percentage markup, and commercial ceiling rounding

export type PriceStrategy = "prefer_sale" | "regular_only" | "dual_strike";
export type RoundStrategy = "exact" | "95" | "99";

export interface CategoryMarginRule {
  rate_new: number;
  rate_refurbished?: number;
  canon_eur?: number;
}

export interface CalculatePriceParams {
  regularPrice: number;
  salePrice?: number | null;
  priceStrategy?: PriceStrategy;
  markupPct?: number;
  roundStrategy?: RoundStrategy;
  overridePrice?: number | null;
}

/**
 * Calculates marketplace offer price taking into account manual overrides,
 * base pricing strategy (regular vs sale), margin markup %, and commercial rounding.
 */
export function calculateOfferPrice(params: CalculatePriceParams): string {
  const {
    regularPrice,
    salePrice,
    priceStrategy = "prefer_sale",
    markupPct = 0,
    roundStrategy = "exact",
    overridePrice,
  } = params;

  // 1. Manual channel override has absolute precedence
  if (overridePrice != null && overridePrice > 0 && !Number.isNaN(overridePrice)) {
    return overridePrice.toFixed(2);
  }

  // 2. Select base price according to strategy
  let basePrice = regularPrice;
  if (priceStrategy === "prefer_sale" || priceStrategy === "dual_strike") {
    if (salePrice != null && salePrice > 0 && !Number.isNaN(salePrice)) {
      basePrice = salePrice;
    }
  }

  if (basePrice <= 0 || Number.isNaN(basePrice)) {
    return "0.00";
  }

  // 3. Apply net commission gross-up: PVP / (1 - pct / 100)
  // Covers the full marketplace commission so the merchant nets basePrice after marketplace fees.
  const safeCommission = Math.min(95, Math.max(0, markupPct));
  const rawPrice =
    safeCommission === 0 ? basePrice : basePrice / (1 - safeCommission / 100);

  // 4. Apply commercial rounding strategy
  let finalPrice: number;
  switch (roundStrategy) {
    case "95": {
      // Commercial .95 ceiling (e.g., 10.20 -> 10.95; 10.95 -> 10.95; 10.96 -> 11.95)
      const diff = rawPrice - 0.95;
      finalPrice = Math.ceil(diff) + 0.95;
      break;
    }
    case "99": {
      // Commercial .99 ceiling (e.g., 10.00 -> 10.99; 10.99 -> 10.99; 11.01 -> 11.99)
      const diff = rawPrice - 0.99;
      finalPrice = Math.ceil(diff) + 0.99;
      break;
    }
    case "exact":
    default: {
      finalPrice = Math.round(rawPrice * 100) / 100;
      break;
    }
  }

  // Ensure non-negative
  if (finalPrice < 0) {
    finalPrice = 0;
  }

  return finalPrice.toFixed(2);
}
