// Endtropia Hub — BackMarket Isolated Island Native Tests
// Covers 20-col CSV generation, CATEGORY_MAP, strict pa_estado, net commission pricing, orders & config diff

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildBackMarketMarketCsvs, type BackMarketProductItem } from "./csvBuilder.ts";
import { normalizeBackMarketOrder } from "./orderAdapter.ts";
import {
  backMarketConfigSchema,
  computeBackMarketConfigDiff,
  type BackMarketConfigPublic,
} from "./types.ts";

const baseProduct: BackMarketProductItem = {
  id: "bm-p1",
  woo_product_id: 3001,
  sku: "IP14-128-BLK",
  ean: "0194253411111",
  title: "Apple iPhone 14 128GB Negro",
  description: "<p>Teléfono revisado</p>",
  brand: "Apple",
  image_url: "https://shop.example.com/iphone14.jpg",
  product_type: "simple",
  regular_price: 520,
  sale_price: 450,
  stock_quantity: 8,
  stock_status: "instock",
  status: "publish",
  attributes: {
    pa_estado: "Excelente",
    pa_color: "Negro",
    pa_almacenamiento: "128GB",
    pa_ram: "6GB",
    pa_pantalla: "6.1",
    weight: 0.172,
    categories: [
      { id: 10, name: "Telefonía", slug: "telefonia", parent: 0 },
      { id: 11, name: "iPhone", slug: "iphone", parent: 10 },
    ],
  },
};

describe("BackMarket 20-col multi-market CSV builder", () => {
  it("emits exact 20-column CSV with net commission gross-up, weight in grams, and localized EU enums", () => {
    const cfg = backMarketConfigSchema.parse({
      price_markup_pct: 10,
      condition_mappings: { Excelente: 0, "Muy bueno": 1, Bueno: 2, Usado: 3, Premium: 9 },
      extra_settings: {
        markets: ["es-es", "sv-se", "de-de"],
        sek_exchange_rate: 10.9,
        category_margins: { "10": { rate_new: 10, rate_refurbished: 10 } },
      },
    });

    const tablet: BackMarketProductItem = {
      ...baseProduct,
      id: "bm-tab1",
      sku: "TAB-S9-128",
      ean: "8806095123456",
      title: "Samsung Galaxy Tab S9 128GB",
      brand: "Samsung",
      attributes: {
        pa_estado: "Muy bueno",
        weight: 0.498,
      },
    };

    const res = buildBackMarketMarketCsvs({
      products: [baseProduct, tablet],
      config: cfg,
      activeReservations: { "bm-p1": 2 },
      overrides: { "bm-p1": { product_id: "bm-p1", custom_price: null, safety_stock: 1, publish_status: "published" } },
      storeCategories: [
        { id: 10, name: "Telefonía", slug: "telefonia", parent_id: 0 },
        { id: 11, name: "iPhone", slug: "iphone", parent_id: 10 },
      ],
    });

    assert.equal(res.summary.exported_offers, 2);
    const esLines = res.csvByMarket["es-es"]!.csv.split("\n");
    assert.equal(esLines.length, 3);
    assert.equal(
      esLines[0],
      "ean;category_id;title;description;brand;price_new;weight;image1;color;sim_lock;screen_size;model;storage;memory;dual_sim;network;sku;quantity;price;state"
    );

    const esPhone = esLines[1]!.split(";");
    assert.equal(esPhone[0], "0194253411111");
    assert.equal(esPhone[1], "2"); // Smartphone
    assert.equal(esPhone[5], "520.00"); // price_new
    assert.equal(esPhone[6], "172"); // grams
    assert.equal(esPhone[9], "Libre");
    assert.equal(esPhone[14], "SIM física + eSIM");
    assert.equal(esPhone[17], "5"); // 8 - 2 reserved - 1 safety
    assert.equal(esPhone[18], "500.00"); // 450 / 0.90
    assert.equal(esPhone[19], "0"); // Excelente -> 0

    const esTab = esLines[2]!.split(";");
    assert.equal(esTab[1], "559"); // Tabletas
    assert.equal(esTab[9], "Sin ranura para tarjeta SIM");
    assert.equal(esTab[19], "1"); // Muy bueno -> 1

    const dePhone = res.csvByMarket["de-de"]!.csv.split("\n")[1]!.split(";");
    assert.equal(dePhone[9], "Ohne Vertrag");
    assert.equal(dePhone[15], "WLAN + 5G");

    const sePhone = res.csvByMarket["sv-se"]!.csv.split("\n")[1]!.split(";");
    assert.equal(sePhone[18], (500 * 10.9).toFixed(2));
  });

  it("strictly omits unmapped pa_estado and unknown categories without silent fallbacks", () => {
    const cfg = backMarketConfigSchema.parse({
      condition_mappings: { Excelente: 0 },
    });

    const res = buildBackMarketMarketCsvs({
      products: [
        { ...baseProduct, id: "unmapped-grade", attributes: { pa_estado: "Como nuevo" } },
        { ...baseProduct, id: "unmapped-cat", title: "Cafetera Espresso Pro", brand: "Krups", attributes: { pa_estado: "Excelente" } },
      ],
      config: cfg,
    });

    assert.equal(res.summary.exported_offers, 0);
    assert.equal(res.summary.skipped_unmapped_condition, 1);
    assert.equal(res.summary.skipped_unmapped_category, 1);
    assert.match(res.productErrors[0]?.reason ?? "", /BackMarket/);
  });

  it("supports category_id_overrides over keyword rules", () => {
    const cfg = backMarketConfigSchema.parse({
      condition_mappings: { Excelente: 9 },
      extra_settings: { category_id_overrides: { telefonia: "999" } },
    });
    const res = buildBackMarketMarketCsvs({ products: [baseProduct], config: cfg });
    const cols = res.csvByMarket["es-es"]!.csv.split("\n")[1]!.split(";");
    assert.equal(cols[1], "999");
    assert.equal(cols[19], "9");
  });

  it("applies rate_refurbished (not rate_new) for BackMarket grade 9 (Premium)", () => {
    const cfg = backMarketConfigSchema.parse({
      price_markup_pct: 10,
      condition_mappings: { Premium: 9 },
      extra_settings: {
        markets: ["es-es"],
        category_margins: { "10": { rate_new: 5, rate_refurbished: 15 } },
      },
    });
    const premiumPhone: BackMarketProductItem = {
      ...baseProduct,
      id: "bm-grade9",
      regular_price: 520,
      sale_price: 450,
      attributes: {
        ...baseProduct.attributes,
        pa_estado: "Premium",
      },
    };
    const res = buildBackMarketMarketCsvs({
      products: [premiumPhone],
      config: cfg,
      storeCategories: [
        { id: 10, name: "Telefonía", slug: "telefonia", parent_id: 0 },
        { id: 11, name: "iPhone", slug: "iphone", parent_id: 10 },
      ],
    });
    const cols = res.csvByMarket["es-es"]!.csv.split("\n")[1]!.split(";");
    assert.equal(cols[19], "9");
    // 450 / (1 - 0.15) = 529.41 (rate_refurbished: 15), NOT 450 / (1 - 0.05) = 473.68 (rate_new: 5)
    assert.equal(cols[18], "529.41");
  });
});

describe("normalizeBackMarketOrder", () => {
  it("normalizes pending state (0/1) vs ready_for_woo (2/3) with NIF and listing SKU", () => {
    const pending = normalizeBackMarketOrder({
      order_id: 987654,
      state: 1,
      currency: "EUR",
      price: "499.00",
      date_creation: "2026-11-27T10:00:00Z",
      payment_method: "CARD",
      billing_address: { first_name: "Ana", last_name: "Pérez", email: "ana@example.com", street: "Mayor 1", postal_code: "28001", city: "Madrid", country: "ES" },
      shipping_address: { first_name: "Ana", last_name: "Pérez", customer_id_number: " 12345678Z ", street: "Mayor 1", postal_code: "28001", city: "Madrid", country: "ES", phone: "600111222" },
      orderlines: [{ id: 1, listing: "IP14-128-BLK", product_title: "iPhone 14", quantity: 1, price: "499.00", state: 0 }],
    });
    assert.equal(pending.action, "pending_acceptance");
    assert.equal(pending.customerNif, "12345678Z");
    assert.equal(pending.lines[0]?.sku, "IP14-128-BLK");
    assert.equal(pending.billing?.email, "ana@example.comm");

    const ready = normalizeBackMarketOrder({
      order_id: 987655,
      orderlines: [
        { listing: "IP14-128-BLK", quantity: 1, price: "499.00", state: 2 },
        { listing: "CANCELLED-SKU", quantity: 1, price: "10.00", state: 5 },
      ],
    });
    assert.equal(ready.action, "ready_for_woo");
    assert.equal(ready.lines.length, 1);
    assert.equal(ready.lines[0]?.sku, "IP14-128-BLK");
  });
});

describe("computeBackMarketConfigDiff", () => {
  it("tracks unsaved changes accurately per workspace tab", () => {
    const base: BackMarketConfigPublic = {
      ...backMarketConfigSchema.parse({}),
      store_id: "s1",
      channel_key: "backmarket",
      module_enabled: true,
      has_api_key: true,
      api_key_last4: "1234",
      last_sync_at: null,
      last_sync_status: "idle",
      last_sync_summary: {},
    };
    const draft: BackMarketConfigPublic = {
      ...base,
      price_markup_pct: 15,
      condition_mappings: { Excelente: 0 },
      extra_settings: { ...base.extra_settings, markets: ["es-es", "fr-fr"] },
    };
    const diff = computeBackMarketConfigDiff(base, draft, "new-token");
    assert.equal(diff.totalChanges, 4);
    assert.equal(diff.byTab.publicacion, 2);
    assert.equal(diff.byTab.reglas, 1);
    assert.equal(diff.byTab.mapeo, 1);
  });
});
