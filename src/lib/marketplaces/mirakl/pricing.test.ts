// Endtropia Hub — Pricing & Commission Gross-Up Engine Tests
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

  it("calculates net commission gross-up PVP / (1 - pct/100) on regular price", () => {
    // 100 / (1 - 0.15) = 117.647 -> 117.65 (merchant nets 100.00 after 15% fee)
    const result15 = calculateOfferPrice({
      regularPrice: 100,
      markupPct: 15,
      roundStrategy: "exact",
    });
    assert.equal(result15, "117.65");
    assert.ok(Number(result15) * 0.85 >= 100);

    // 100 / (1 - 0.10) = 111.11
    const result10 = calculateOfferPrice({
      regularPrice: 100,
      markupPct: 10,
      roundStrategy: "exact",
    });
    assert.equal(result10, "111.11");
  });

  it("prefers sale price when strategy is prefer_sale and salePrice > 0", () => {
    // 80 / (1 - 0.10) = 88.89
    const result = calculateOfferPrice({
      regularPrice: 100,
      salePrice: 80,
      priceStrategy: "prefer_sale",
      markupPct: 10,
      roundStrategy: "exact",
    });
    assert.equal(result, "88.89");
  });

  it("falls back to regular price when salePrice is null or 0 in prefer_sale", () => {
    const result = calculateOfferPrice({
      regularPrice: 100,
      salePrice: 0,
      priceStrategy: "prefer_sale",
      markupPct: 10,
      roundStrategy: "exact",
    });
    assert.equal(result, "111.11");
  });

  it("ignores sale price when strategy is regular_only", () => {
    const result = calculateOfferPrice({
      regularPrice: 100,
      salePrice: 80,
      priceStrategy: "regular_only",
      markupPct: 10,
      roundStrategy: "exact",
    });
    assert.equal(result, "111.11");
  });

  it("applies commercial .95 rounding ceiling correctly", () => {
    // 100 / 0.90 = 111.11 -> .95 ceiling -> 111.95
    assert.equal(
      calculateOfferPrice({
        regularPrice: 100,
        markupPct: 10,
        roundStrategy: "95",
      }),
      "111.95"
    );

    // Exact .95 remains .95
    assert.equal(
      calculateOfferPrice({
        regularPrice: 10.95,
        markupPct: 0,
        roundStrategy: "95",
      }),
      "10.95"
    );

    // Exceeding .95 rolls to next .95
    assert.equal(
      calculateOfferPrice({
        regularPrice: 10.96,
        markupPct: 0,
        roundStrategy: "95",
      }),
      "11.95"
    );
  });

  it("applies commercial .99 rounding ceiling correctly", () => {
    // 100 / 0.90 = 111.11 -> .99 ceiling -> 111.99
    assert.equal(
      calculateOfferPrice({
        regularPrice: 100,
        markupPct: 10,
        roundStrategy: "99",
      }),
      "111.99"
    );

    // Exact .99 remains .99
    assert.equal(
      calculateOfferPrice({
        regularPrice: 10.99,
        markupPct: 0,
        roundStrategy: "99",
      }),
      "10.99"
    );
  });

  it("handles 0, negative, and >= 100% commission safely without division by zero", () => {
    assert.equal(calculateOfferPrice({ regularPrice: 0 }), "0.00");
    assert.equal(calculateOfferPrice({ regularPrice: -50 }), "0.00");
    assert.equal(
      calculateOfferPrice({ regularPrice: 100, markupPct: 100, roundStrategy: "exact" }),
      "2000.00"
    );
  });
});
