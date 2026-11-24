// Endtropia Hub — Mirakl Offer CSV Builder Tests
// Native Node.js test suite

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildMiraklOfferCsv,
  escapeCsvField,
  resolveConditionStateCode,
  resolveCategoryMarkupPct,
  type ProductCatalogItem,
} from "./csvBuilder.ts";
import { marketplaceConfigSchema } from "./types.ts";

describe("csvBuilder", () => {
  const defaultConfig = marketplaceConfigSchema.parse({});

  it("escapes fields containing semicolons and quotes RFC 4180", () => {
    assert.equal(escapeCsvField("SKU-123"), "SKU-123");
    assert.equal(escapeCsvField('SKU;"test"'), '"SKU;""test"""');
  });

  it("resolves mapped conditions strictly and flags unmapped or empty values", () => {
    const res1 = resolveConditionStateCode({ pa_estado: "Como nuevo" }, "pa_estado", {
      Nuevo: 11,
      "Como nuevo": 1,
    });
    assert.equal(res1.mapped, true);
    assert.equal(res1.stateCode, 1);

    // Case-insensitive match
    const resCi = resolveConditionStateCode({ pa_estado: "Como Nuevo" }, "pa_estado", {
      "Como nuevo": 1,
    });
    assert.equal(resCi.mapped, true);
    assert.equal(resCi.stateCode, 1);

    // Unmapped condition must NOT silently fallback to 11
    const resUnmapped = resolveConditionStateCode({ pa_estado: "Usado" }, "pa_estado", {
      Nuevo: 11,
    });
    assert.equal(resUnmapped.mapped, false);
    assert.equal(resUnmapped.stateCode, null);
    assert.match(resUnmapped.reason || "", /Usado/);

    // Empty condition must flag missing attribute
    const resEmpty = resolveConditionStateCode({}, "pa_estado", { Nuevo: 11 });
    assert.equal(resEmpty.mapped, false);
    assert.match(resEmpty.reason || "", /vacío/);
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
        attributes: { pa_estado: "Nuevo" },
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
        attributes: { pa_estado: "Nuevo" },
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
        attributes: { pa_estado: "Nuevo" },
      },
    ];

    const result = buildMiraklOfferCsv({
      products,
      config: defaultConfig,
      activeReservations: { p1: 3 },
      overrides: { p1: { product_id: "p1", safety_stock: 2 } },
    });

    const lines = result.csv.trim().split("\r\n");
    assert.equal(lines.length, 2);
    assert.match(lines[1] ?? "", /;5;11;update;1/);
  });

  it("sets quantity to 0 when stock < threshold or channel override publish_status is paused", () => {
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
        stock_quantity: 1,
        stock_status: "instock",
        status: "publish",
        attributes: { pa_estado: "Nuevo" },
      },
      {
        id: "p2",
        woo_product_id: 302,
        sku: "PHONE-C",
        ean: "8431234567892",
        title: "Phone C",
        product_type: "simple",
        regular_price: 300,
        sale_price: null,
        stock_quantity: 10,
        stock_status: "instock",
        status: "publish",
        attributes: { pa_estado: "Nuevo" },
      },
    ];

    const cfg = { ...defaultConfig, min_stock_threshold: 2 };
    const result = buildMiraklOfferCsv({
      products,
      config: cfg,
      overrides: { p2: { product_id: "p2", publish_status: "paused" } },
    });

    const lines = result.csv.trim().split("\r\n");
    assert.match(lines[1] ?? "", /;0;11;update;1/);
    assert.match(lines[2] ?? "", /;0;11;update;1/);
  });

  it("omits unmapped conditions and zero-price items while reporting exact product errors", () => {
    const products: ProductCatalogItem[] = [
      {
        id: "p-unmapped",
        woo_product_id: 401,
        sku: "SKU-UNMAPPED",
        ean: "8431234567890",
        title: "Used Phone",
        product_type: "simple",
        regular_price: 200,
        sale_price: null,
        stock_quantity: 2,
        stock_status: "instock",
        status: "publish",
        attributes: { pa_estado: "Usado Grado Z" },
      },
      {
        id: "p-free",
        woo_product_id: 402,
        sku: "SKU-FREE",
        ean: "8431234567891",
        title: "Zero Price Item",
        product_type: "simple",
        regular_price: 0,
        sale_price: null,
        stock_quantity: 5,
        stock_status: "instock",
        status: "publish",
        attributes: { pa_estado: "Nuevo" },
      },
    ];

    const result = buildMiraklOfferCsv({ products, config: defaultConfig });
    assert.equal(result.rowCount, 0);
    assert.equal(result.summary.skipped_unmapped_condition, 1);
    assert.equal(result.summary.skipped_invalid_price, 1);
    assert.equal(result.productErrors.length, 2);
    assert.equal(result.productErrors[0]?.productId, "p-unmapped");
  });

  it("filters products by category when category_filter_mode is include", () => {
    const products: ProductCatalogItem[] = [
      {
        id: "p1",
        woo_product_id: 501,
        sku: "PHONE-SMART",
        ean: "8431234567890",
        title: "Smartphone Pro",
        product_type: "simple",
        regular_price: 600,
        sale_price: null,
        stock_quantity: 4,
        stock_status: "instock",
        status: "publish",
        attributes: {
          pa_estado: "Nuevo",
          categories: [{ id: 150, name: "Smartphones", slug: "smartphones" }],
        },
      },
      {
        id: "p2",
        woo_product_id: 502,
        sku: "CASE-GEL",
        ean: "8431234567891",
        title: "Funda de Gel",
        product_type: "simple",
        regular_price: 10,
        sale_price: null,
        stock_quantity: 20,
        stock_status: "instock",
        status: "publish",
        attributes: {
          pa_estado: "Nuevo",
          categories: [{ id: 99, name: "Accesorios", slug: "accesorios" }],
        },
      },
    ];

    const cfg = {
      ...defaultConfig,
      category_filter_mode: "include" as const,
      selected_categories: ["150"],
    };

    const result = buildMiraklOfferCsv({ products, config: cfg });
    assert.equal(result.summary.skipped_category_filter, 1);
    assert.equal(result.summary.exported_offers, 1);
    assert.match(result.csv, /PHONE-SMART/);
    assert.doesNotMatch(result.csv, /CASE-GEL/);
  });

  it("applies category-specific margin differentiating new vs refurbished and picks max across multi-categories", () => {
    const categoryMargins = {
      Smartphones: { rate_new: 7, rate_refurbished: 9 },
      Accesorios: { rate_new: 15, rate_refurbished: 17 },
    };

    assert.equal(
      resolveCategoryMarkupPct({ categories: [{ id: 150, name: "Smartphones" }] }, 11, 10, categoryMargins),
      7
    );
    assert.equal(
      resolveCategoryMarkupPct({ categories: [{ id: 150, slug: "smartphones" }] }, 1, 10, categoryMargins),
      9
    );
    // Multi-category picks highest conservative commission (17% over 9%)
    assert.equal(
      resolveCategoryMarkupPct(
        { categories: [{ name: "Smartphones" }, { name: "Accesorios" }] },
        1,
        10,
        categoryMargins
      ),
      17
    );
    assert.equal(
      resolveCategoryMarkupPct({ categories: [{ name: "Otros" }] }, 11, 10, categoryMargins),
      10
    );
  });
});
