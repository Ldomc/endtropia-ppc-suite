// Endtropia Hub — EAN Waterfall & Validation Tests
// Native Node.js test suite

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resolveOfferEan, isValidBarcode, sanitizeBarcode } from "./eanWaterfall.ts";

describe("eanWaterfall", () => {
  it("sanitizes spaces and dashes", () => {
    assert.equal(sanitizeBarcode(" 843-12345-67890 "), "8431234567890");
    assert.equal(sanitizeBarcode(8431234567890), "8431234567890");
    assert.equal(sanitizeBarcode(null), "");
  });

  it("validates standard EAN lengths", () => {
    assert.equal(isValidBarcode("12345678"), true); // 8 digits (EAN-8)
    assert.equal(isValidBarcode("123456789012"), true); // 12 digits (UPC-12)
    assert.equal(isValidBarcode("8431234567890"), true); // 13 digits (EAN-13)
    assert.equal(isValidBarcode("18431234567897"), true); // 14 digits (ITF-14)
    assert.equal(isValidBarcode("1234"), false); // Too short
    assert.equal(isValidBarcode("84312345678901234"), false); // Too long
    assert.equal(isValidBarcode("843123456789A"), false); // Contains letter
  });

  it("prioritizes channel-specific EAN over native product EAN", () => {
    const res = resolveOfferEan({
      productEan: "8430000000001",
      attributes: {
        channel_eans: {
          ean_pccomponentes: "8439999999999",
        },
      },
      eanPriority: ["ean_pccomponentes", "ean"],
    });

    assert.equal(res.isValid, true);
    assert.equal(res.ean, "8439999999999");
    assert.equal(res.sourceKey, "ean_pccomponentes");
  });

  it("falls back to product table EAN if channel EAN is missing", () => {
    const res = resolveOfferEan({
      productEan: "8431234567890",
      attributes: {
        channel_eans: {},
      },
      eanPriority: ["ean_pccomponentes", "ean"],
    });

    assert.equal(res.isValid, true);
    assert.equal(res.ean, "8431234567890");
    assert.equal(res.sourceKey, "ean");
  });

  it("flags invalid EAN when requireValidEan is true", () => {
    const res = resolveOfferEan({
      productEan: "INVALID_123",
      requireValidEan: true,
    });

    assert.equal(res.isValid, false);
    assert.equal(res.ean, "INVALID123");
    assert.match(res.reason ?? "", /failed GTIN\/EAN validation/);
  });

  it("accepts non-standard barcode when requireValidEan is false", () => {
    const res = resolveOfferEan({
      productEan: "SKU12345",
      requireValidEan: false,
    });

    assert.equal(res.isValid, true);
    assert.equal(res.ean, "SKU12345");
  });

  it("handles completely missing barcode gracefully", () => {
    const res = resolveOfferEan({
      productEan: null,
      attributes: {},
    });

    assert.equal(res.isValid, false);
    assert.equal(res.ean, null);
  });
});
