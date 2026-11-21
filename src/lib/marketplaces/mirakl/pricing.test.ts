// Endtropia Hub — Pricing & Margin Engine Tests
// Native Node.js test suite

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateOfferPrice } from "./pricing.ts";

describe("calculateOfferPrice", () => {
  it("uses override price when provided", () => {
    const result = calculateOfferPrice({
      regularPrice: 100,
      salePrice: 80,
      overridePrice: 92.5,
      markupPct: 15,
      roundStrategy: "99",
    });
    assert.equal(result, "92.50");
  });

  it("calculates exact price with markup on regular price", () => {
    const result = calculateOfferPrice({
      regularPrice: 100,
      markupPct: 10,
      roundStrategy: "exact",
    });
    assert.equal(result, "110.00");
  });

  it("prefers sale price when strategy is prefer_sale and salePrice > 0", () => {
    const result = calculateOfferPrice({
      regularPrice: 100,
      salePrice: 80,
      priceStrategy: "prefer_sale",
      markupPct: 10,
      roundStrategy: "exact",
    });
    assert.equal(result, "88.00");
  });

  it("falls back to regular price when salePrice is null or 0 in prefer_sale", () => {
    const result = calculateOfferPrice({
      regularPrice: 100,
      salePrice: 0,
      priceStrategy: "prefer_sale",
      markupPct: 10,
      roundStrategy: "exact",
    });
    assert.equal(result, "110.00");
  });

  it("ignores sale price when strategy is regular_only", () => {
    const result = calculateOfferPrice({
      regularPrice: 100,
      salePrice: 80,
      priceStrategy: "regular_only",
      markupPct: 10,
      roundStrategy: "exact",
    });
    assert.equal(result, "110.00");
  });

  it("applies commercial .95 rounding ceiling correctly", () => {
    // 100 * 1.102 = 110.20 -> ceil(110.20 - 0.95) = ceil(109.25) = 110 -> 110 + 0.95 = 110.95
    assert.equal(
      calculateOfferPrice({
        regularPrice: 100,
        markupPct: 10.2,
        roundStrategy: "95",
      }),
      "110.95"
    );

    // Exact .95 remains .95
    assert.equal(
      calculateOfferPrice({
        regularPrice: 10,
        markupPct: 9.5, // 10.95
        roundStrategy: "95",
      }),
      "10.95"
    );

    // Exceeding .95 rolls to next .95
    assert.equal(
      calculateOfferPrice({
        regularPrice: 10,
        markupPct: 9.6, // 10.96
        roundStrategy: "95",
      }),
      "11.95"
    );
  });

  it("applies commercial .99 rounding ceiling correctly", () => {
    // 100 * 1.10 = 110.00 -> ceil(110.00 - 0.99) = ceil(109.01) = 110 -> 110 + 0.99 = 110.99
    assert.equal(
      calculateOfferPrice({
        regularPrice: 100,
        markupPct: 10,
        roundStrategy: "99",
      }),
      "110.99"
    );

    // Exact .99 remains .99
    assert.equal(
      calculateOfferPrice({
        regularPrice: 10,
        markupPct: 9.9, // 10.99
        roundStrategy: "99",
      }),
      "10.99"
    );
  });

  it("handles 0 or invalid price gracefully", () => {
    assert.equal(calculateOfferPrice({ regularPrice: 0 }), "0.00");
    assert.equal(calculateOfferPrice({ regularPrice: -50 }), "0.00");
  });
});
