// Endtropia Hub — Carrefour & PhoneHouse (Mirakl "es_fiscal" 10-col CSV + Fail-Closed Guards) Tests
// Native Node.js test suite contrasted against flujos/*.json and doc_mirakl/

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildMiraklOfferCsv, type ProductCatalogItem } from "./csvBuilder.ts";
import { getMiraklBaseUrl, MiraklMmpClient } from "./client.ts";
import { marketplaceConfigSchema } from "./types.ts";
import { CHANNEL_CATALOG } from "../channelCatalog.ts";
import { MIRAKL_CHANNELS, getMiraklChannel } from "../registry.ts";
import { MODULE_REGISTRY } from "../../modules/moduleRegistry.ts";

describe("es_fiscal Mirakl CSV profile (Carrefour & PhoneHouse)", () => {
  const sampleProducts: ProductCatalogItem[] = [
    {
      id: "p-cf-new",
      woo_product_id: 2001,
      sku: "CF-PIXEL-9",
      ean: "8430000000101",
      title: "Google Pixel 9",
      product_type: "simple",
      regular_price: 810,
      sale_price: 720,
      stock_quantity: 5,
      stock_status: "instock",
      status: "publish",
      vat_type: "standard",
      attributes: {
        pa_estado: "Nuevo",
        channel_eans: {
          ean_carrefour: "0840244709991",
          ean_phonehouse: "0840244709992",
        },
        categories: [
          { id: 10, name: "Telefonía", slug: "telefonia", parent: 0 },
          { id: 11, name: "Smartphones", slug: "smartphones", parent: 10 },
        ],
      },
    },
    {
      id: "p-ph-rebu",
      woo_product_id: 2002,
      sku: "PH-IP14-EXC",
      ean: "0194253411111",
      title: "iPhone 14 Excelente",
      product_type: "simple",
      regular_price: 450,
      sale_price: null,
      stock_quantity: 4,
      stock_status: "instock",
      status: "publish",
      vat_type: "standard",
      attributes: {
        pa_estado: "Excelente",
        pa_regimen: "REBU",
        categories: [
          { id: 10, name: "Telefonía", slug: "telefonia", parent: 0 },
          { id: 11, name: "Smartphones", slug: "smartphones", parent: 10 },
        ],
      },
    },
  ];

  it("emits exact 10-column es_fiscal CSV for Carrefour without strike-price-type or discount-price", () => {
    const cf = MIRAKL_CHANNELS.carrefour;
    const cfg = marketplaceConfigSchema.parse({
      channel_key: "carrefour",
      ean_priority: cf.defaultEanPriority,
      leadtime_to_ship: cf.defaultLeadtimeToShip,
      price_markup_pct: 10,
      price_strategy: "dual_strike", // es_fiscal ignores dual_strike and emits single price
      condition_mappings: { Nuevo: 11, Excelente: 10 },
    });

    const res = buildMiraklOfferCsv({
      products: sampleProducts,
      config: cfg,
      channelLabel: cf.label,
      csvProfile: cf.csvProfile,
    });

    const lines = res.csv.trim().split("\r\n");
    assert.equal(lines.length, 3);
    assert.equal(
      lines[0],
      "sku;product-id;product-id-type;price;quantity;state;leadtime-to-ship;canon;tipo-iva;update-delete"
    );
    assert.doesNotMatch(res.csv, /state-code|strike-price-type|discount-price/);
    // 720 / 0.90 = 800.00; ean_carrefour wins; leadtime 2; canon 0; tipo-iva 21
    assert.equal(lines[1], "CF-PIXEL-9;0840244709991;EAN;800.00;5;11;2;0;21;update");
    // 450 / 0.90 = 500.00; state 10 (Reacondicionado Carrefour); REBU -> tipo-iva 0
    assert.equal(lines[2], "PH-IP14-EXC;0194253411111;EAN;500.00;4;10;2;0;0;update");
  });

  it("emits PhoneHouse es_fiscal CSV with ean_phonehouse priority, category inheritance, and stock reservations", () => {
    const ph = MIRAKL_CHANNELS.phonehouse;
    const cfg = marketplaceConfigSchema.parse({
      channel_key: "phonehouse",
      ean_priority: ph.defaultEanPriority,
      leadtime_to_ship: ph.defaultLeadtimeToShip,
      price_markup_pct: 12,
      condition_mappings: { Nuevo: 11, "Como nuevo": 1, Excelente: 2, Bueno: 3 },
      extra_settings: {
        category_margins: {
          "10": { rate_new: 10, rate_refurbished: 10 },
        },
      },
    });

    const res = buildMiraklOfferCsv({
      products: sampleProducts,
      config: cfg,
      activeReservations: { "p-ph-rebu": 2 },
      storeCategories: [
        { id: 10, name: "Telefonía", slug: "telefonia", parent_id: 0, product_count: 2 },
        { id: 11, name: "Smartphones", slug: "smartphones", parent_id: 10, product_count: 2 },
      ],
      channelLabel: ph.label,
      csvProfile: ph.csvProfile,
    });

    const lines = res.csv.trim().split("\r\n");
    assert.equal(lines.length, 3);
    // ean_phonehouse wins; inherits parent category 10% (720 / 0.90 = 800.00)
    assert.equal(lines[1], "CF-PIXEL-9;0840244709992;EAN;800.00;5;11;2;0;21;update");
    // stock 4 - reserved 2 = 2; state 2 (Excelente in PhoneHouse); REBU 0%
    assert.equal(lines[2], "PH-IP14-EXC;0194253411111;EAN;500.00;2;2;2;0;0;update");
  });

  it("strictly omits unmapped pa_estado without falling back to 11 and attributes errors by channel", () => {
    const cf = MIRAKL_CHANNELS.carrefour;
    const res = buildMiraklOfferCsv({
      products: [
        {
          ...sampleProducts[0]!,
          attributes: { pa_estado: "Estado No Mapeado" },
        },
      ],
      config: marketplaceConfigSchema.parse({
        channel_key: "carrefour",
        ean_priority: cf.defaultEanPriority,
        condition_mappings: cf.defaultConditionMappings,
      }),
      channelLabel: cf.label,
      csvProfile: cf.csvProfile,
    });

    assert.equal(res.rowCount, 0);
    assert.equal(res.summary.skipped_unmapped_condition, 1);
    assert.match(res.productErrors[0]?.reason ?? "", /Carrefour/);
    assert.doesNotMatch(res.productErrors[0]?.reason ?? "", /PcComponentes/);
  });

  it("preserves PcComponentes 8-col standard and MediaMarkt 11-col profiles with zero regressions", () => {
    const pccRes = buildMiraklOfferCsv({
      products: [sampleProducts[0]!],
      config: marketplaceConfigSchema.parse({ channel_key: "pccomponentes" }),
      channelLabel: "PcComponentes",
      csvProfile: MIRAKL_CHANNELS.pccomponentes.csvProfile,
    });
    assert.equal(
      pccRes.csv.trim().split("\r\n")[0],
      "sku;product-id;product-id-type;price;quantity;state-code;update-delete;leadtime-to-ship"
    );

    const mmRes = buildMiraklOfferCsv({
      products: [sampleProducts[0]!],
      config: marketplaceConfigSchema.parse({
        channel_key: "mediamarkt",
        condition_mappings: { Nuevo: 11 },
      }),
      channelLabel: "MediaMarkt",
      csvProfile: MIRAKL_CHANNELS.mediamarkt.csvProfile,
    });
    assert.equal(
      mmRes.csv.trim().split("\r\n")[0],
      "sku;product-id;product-id-type;price;quantity;state;leadtime-to-ship;canon;tipo-iva;strike-price-type;update-delete"
    );
  });
});

describe("Mirakl fail-closed sandbox guard & Isla 5C-1 registry governance", () => {
  it("fails closed when environment is test and channel has no verified sandbox URL", () => {
    assert.throws(
      () => getMiraklBaseUrl("carrefour", "test"),
      /no tiene URL Staging\/Test verificada/
    );
    assert.throws(
      () => new MiraklMmpClient({ apiKey: "dummy-key", channelKey: "phonehouse", environment: "test" }),
      /no tiene URL Staging\/Test verificada/
    );

    assert.equal(getMiraklBaseUrl("carrefour", "prod"), "https://carrefoures-prod.mirakl.net");
    assert.equal(getMiraklBaseUrl("phonehouse", "prod"), "https://phonehousespain-prod.mirakl.net");
    assert.equal(getMiraklBaseUrl("pccomponentes", "test"), "https://pccomponentes-eval.mirakl.net");
    assert.equal(getMiraklBaseUrl("mediamarkt", "test"), "https://mediamarktsaturn-sandbox.mirakl.net");
  });

  it("keeps fail-closed defaults, verified channels only, and balanced Hub expand catalog", () => {
    assert.deepEqual(MIRAKL_CHANNELS.carrefour.defaultConditionMappings, {});
    assert.deepEqual(MIRAKL_CHANNELS.phonehouse.defaultConditionMappings, {});
    assert.equal(MIRAKL_CHANNELS.carrefour.enabledInUi, true);
    assert.equal(MIRAKL_CHANNELS.phonehouse.enabledInUi, true);
    assert.equal(MIRAKL_CHANNELS.worten.enabledInUi, false);

    for (const unverified of ["fnac", "elcorteingles", "conforama", "decathlon", "pixmania"]) {
      assert.equal(getMiraklChannel(unverified), null);
    }

    assert.equal(MODULE_REGISTRY.marketplace_carrefour?.defaultEnabled, false);
    assert.equal(MODULE_REGISTRY.marketplace_phonehouse?.defaultEnabled, false);

    const expandFeatured = CHANNEL_CATALOG.filter((c) => !c.implementedInHub && c.featuredInExpand);
    assert.equal(expandFeatured.length, 4);
    assert.equal(CHANNEL_CATALOG.find((c) => c.key === "carrefour")?.implementedInHub, true);
    assert.equal(CHANNEL_CATALOG.find((c) => c.key === "phonehouse")?.implementedInHub, true);
    assert.equal(CHANNEL_CATALOG.find((c) => c.key === "worten")?.implementedInHub, false);
  });
});
