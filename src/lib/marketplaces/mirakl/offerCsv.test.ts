// Endtropia Hub — Mirakl Offer CSV Builder Tests
// Native Node.js test suite

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildMiraklOfferCsv,
  escapeCsvField,
  resolveConditionStateCode,
  type ProductCatalogItem,
} from "./csvBuilder.ts";
import { marketplaceConfigSchema } from "./types.ts";

describe("csvBuilder", () => {
  const defaultConfig = marketplaceConfigSchema.parse({});

  it("escapes fields containing semicolons and quotes RFC 4180", () => {
    assert.equal(escapeCsvField("SKU-123"), "SKU-123");
    assert.equal(escapeCsvField('SKU;"test"'), '"SKU;""test"""');
  });

  it("resolves state-code condition from attributes", () => {
    const code1 = resolveConditionStateCode({ pa_estado: "Como nuevo" }, "pa_estado", {
      Nuevo: 11,
      "Como nuevo": 1,
    });
    assert.equal(code1, 1);

    const codeDefault = resolveConditionStateCode({}, "pa_estado", {
      Nuevo: 11,
    });
    assert.equal(codeDefault, 11);
  });

  it("skips parent variable products to prevent Mirakl validation errors", () => {
    const products: ProductCatalogItem[] = [
      {
        id: "p1",
        woo_product_id: 101,
        sku: "PARENT-VAR",
        ean: "8431234567890",
        title: "Parent Variable T-Shirt",
        product_type: "variable",
        regular_price: 20,
        sale_price: null,
        stock_quantity: 10,
        stock_status: "instock",
        status: "publish",
        attributes: {},
      },
      {
        id: "p2",
        woo_product_id: 102,
        sku: "VAR-S",
        ean: "8431234567891",
        title: "T-Shirt Small",
        product_type: "variation",
        regular_price: 20,
        sale_price: null,
        stock_quantity: 5,
        stock_status: "instock",
        status: "publish",
        attributes: {},
      },
    ];

    const result = buildMiraklOfferCsv({ products, config: defaultConfig });
    assert.equal(result.summary.skipped_variable_parents, 1);
    assert.equal(result.summary.exported_offers, 1);
    assert.match(result.csv, /VAR-S/);
    assert.doesNotMatch(result.csv, /PARENT-VAR/);
  });

  it("prevents overselling by subtracting active reservations and safety stock", () => {
    const products: ProductCatalogItem[] = [
      {
        id: "p1",
        woo_product_id: 201,
        sku: "PHONE-A",
        ean: "8431234567890",
        title: "Phone A",
        product_type: "simple",
        regular_price: 500,
        sale_price: null,
        stock_quantity: 10,
        stock_status: "instock",
        status: "publish",
        attributes: {},
      },
    ];

    // 10 physical - 3 reserved - 2 safety = 5 available
    const result = buildMiraklOfferCsv({
      products,
      config: defaultConfig,
      activeReservations: { p1: 3 },
      overrides: { p1: { product_id: "p1", safety_stock: 2 } },
    });

    const lines = result.csv.trim().split("\r\n");
    assert.equal(lines.length, 2); // header + 1 row
    assert.match(lines[1] ?? "", /;5;11;update;1/);
  });

  it("sets quantity to 0 when available stock is below min_stock_threshold or paused", () => {
    const products: ProductCatalogItem[] = [
      {
        id: "p1",
        woo_product_id: 301,
        sku: "PHONE-B",
        ean: "8431234567890",
        title: "Phone B",
        product_type: "simple",
        regular_price: 300,
        sale_price: null,
        stock_quantity: 1, // min_stock_threshold is 2
        stock_status: "instock",
        status: "publish",
        attributes: {},
      },
    ];

    const cfg = { ...defaultConfig, min_stock_threshold: 2 };
    const result = buildMiraklOfferCsv({
      products,
      config: cfg,
    });

    const lines = result.csv.trim().split("\r\n");
    // Quantity should be published as 0 to shut off sales without deleting listing
    assert.match(lines[1] ?? "", /;0;11;update;1/);
  });
});
