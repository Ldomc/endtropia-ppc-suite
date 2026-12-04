// Endtropia Hub — MediaMarkt (Mirakl) CSV Builder & Dual-Strike Tests
// Native Node.js test suite

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildMiraklOfferCsv, type ProductCatalogItem } from "./csvBuilder.ts";
import {
  findMiraklConditionMapping,
  resolveConditionStateCode,
  resolveMiraklOfferPricing,
  resolveMiraklVatRate,
} from "./offerHelpers.ts";
import { marketplaceConfigSchema } from "./types.ts";
import { MIRAKL_CHANNELS } from "../registry.ts";

describe("MediaMarkt Mirakl CSV profile", () => {
  const mmChannel = MIRAKL_CHANNELS.mediamarkt;
  const baseConfig = marketplaceConfigSchema.parse({
    channel_key: "mediamarkt",
    ean_priority: mmChannel.defaultEanPriority,
    leadtime_to_ship: mmChannel.defaultLeadtimeToShip,
    price_markup_pct: 10,
    price_strategy: "prefer_sale",
    round_strategy: "exact",
    condition_mappings: {
      Nuevo: 11,
      "Como nuevo": 10,
      Excelente: 8,
      Bueno: 7,
    },
    extra_settings: {
      strike_price_type: "recommended-retail-price",
    },
  });

  const sampleProducts: ProductCatalogItem[] = [
    {
      id: "p-new-sale",
      woo_product_id: 1001,
      sku: "MM-IPHONE-15",
      ean: "8430000000001",
      title: "iPhone 15 128GB",
      product_type: "simple",
      regular_price: 900,
      sale_price: 810,
      stock_quantity: 6,
      stock_status: "instock",
      status: "publish",
      vat_type: "standard",
      attributes: {
        pa_estado: "Nuevo",
        channel_eans: { ean_mediamarkt: "0194253409999" },
      },
    },
    {
      id: "p-rebu-nosale",
      woo_product_id: 1002,
      sku: "MM-GALAXY-S23",
      ean: "8806094712345",
      title: "Galaxy S23 Reacondicionado",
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
      },
    },
  ];

  it("emits official MediaMarkt 11-column header and values in prefer_sale mode", () => {
    const res = buildMiraklOfferCsv({
      products: sampleProducts,
      config: baseConfig,
      channelLabel: mmChannel.label,
      csvProfile: mmChannel.csvProfile,
      defaultStrikePriceType: mmChannel.defaultStrikePriceType,
    });

    const lines = res.csv.trim().split("\r\n");
    assert.equal(lines.length, 3);
    assert.equal(
      lines[0],
      "sku;product-id;product-id-type;price;quantity;state;leadtime-to-ship;canon;tipo-iva;strike-price-type;update-delete"
    );
    // 810 / 0.90 = 900.00; ean_mediamarkt wins; VAT 21; leadtime 2; canon 0
    assert.equal(
      lines[1],
      "MM-IPHONE-15;0194253409999;EAN;900.00;6;11;2;0;21;recommended-retail-price;update"
    );
    // 450 / 0.90 = 500.00; REBU -> tipo-iva 0; state 8 (Excelente)
    assert.equal(
      lines[2],
      "MM-GALAXY-S23;8806094712345;EAN;500.00;4;8;2;0;0;recommended-retail-price;update"
    );
  });

  it("emits discount-price and strike-price-type in dual_strike mode and leaves discount blank without sale", () => {
    const dualConfig = {
      ...baseConfig,
      price_strategy: "dual_strike" as const,
      extra_settings: {
        strike_price_type: "lowest-prior-price-according-to-state-law",
      },
    };

    const res = buildMiraklOfferCsv({
      products: sampleProducts,
      config: dualConfig,
      channelLabel: mmChannel.label,
      csvProfile: mmChannel.csvProfile,
      defaultStrikePriceType: mmChannel.defaultStrikePriceType,
    });

    const lines = res.csv.trim().split("\r\n");
    assert.equal(
      lines[0],
      "sku;product-id;product-id-type;price;discount-price;quantity;state;leadtime-to-ship;canon;tipo-iva;strike-price-type;update-delete"
    );
    // Regular: 900 / 0.90 = 1000.00, Discount: 810 / 0.90 = 900.00
    assert.equal(
      lines[1],
      "MM-IPHONE-15;0194253409999;EAN;1000.00;900.00;6;11;2;0;21;lowest-prior-price-according-to-state-law;update"
    );
    // No sale -> discount-price cell empty ""
    assert.equal(
      lines[2],
      "MM-GALAXY-S23;8806094712345;EAN;500.00;;4;8;2;0;0;lowest-prior-price-according-to-state-law;update"
    );
  });

  it("omits discount-price when overridePrice is set or commercial rounding collapses discount >= price", () => {
    const overrideRes = resolveMiraklOfferPricing({
      regularPrice: 100,
      salePrice: 80,
      priceStrategy: "dual_strike",
      markupPct: 10,
      roundStrategy: "exact",
      overridePrice: 95,
      supportsDualStrike: true,
    });
    assert.deepEqual(overrideRes, { price: "95.00", discountPrice: "" });

    // Both 90.05/0.90 (100.06) and 90.01/0.90 (100.01) round to 100.99 -> must NOT emit discount-price === price
    const collapsedRes = resolveMiraklOfferPricing({
      regularPrice: 90.05,
      salePrice: 90.01,
      priceStrategy: "dual_strike",
      markupPct: 10,
      roundStrategy: "99",
      supportsDualStrike: true,
    });
    assert.equal(collapsedRes.price, "100.99");
    assert.equal(collapsedRes.discountPrice, "");
  });

  it("resolves tipo-iva reliably for REBU vs standard regime", () => {
    assert.equal(resolveMiraklVatRate("0", {}), "0");
    assert.equal(resolveMiraklVatRate("REBU", {}), "0");
    assert.equal(resolveMiraklVatRate("standard", { pa_regimen: "REBU" }), "0");
    assert.equal(resolveMiraklVatRate("standard", {}), "21");
  });

  it("attributes unmapped condition errors to MediaMarkt and never falls back to 11", () => {
    const res = buildMiraklOfferCsv({
      products: [
        {
          ...sampleProducts[0]!,
          attributes: { pa_estado: "Grado Z Desconocido" },
        },
      ],
      config: baseConfig,
      channelLabel: mmChannel.label,
      csvProfile: mmChannel.csvProfile,
    });

    assert.equal(res.rowCount, 0);
    assert.equal(res.summary.skipped_unmapped_condition, 1);
    assert.match(res.productErrors[0]?.reason ?? "", /MediaMarkt/);
    assert.doesNotMatch(res.productErrors[0]?.reason ?? "", /PcComponentes/);
  });

  it("preserves exact 8-column PcComponentes CSV with zero regressions", () => {
    const pccConfig = marketplaceConfigSchema.parse({
      channel_key: "pccomponentes",
      price_strategy: "dual_strike",
    });
    const res = buildMiraklOfferCsv({
      products: [sampleProducts[0]!],
      config: pccConfig,
      channelLabel: "PcComponentes",
      csvProfile: "standard",
    });

    const lines = res.csv.trim().split("\r\n");
    assert.equal(
      lines[0],
      "sku;product-id;product-id-type;price;quantity;state-code;update-delete;leadtime-to-ship"
    );
    assert.doesNotMatch(res.csv, /strike-price-type|discount-price|canon|tipo-iva/);
  });

  it("matches conditions case-insensitively, ignores attrs.condition fallback, and skips out-of-stock unmapped errors", () => {
    assert.deepEqual(findMiraklConditionMapping({ "Como nuevo": 10 }, "Como Nuevo"), {
      key: "Como nuevo",
      code: 10,
    });
    const noFallback = resolveConditionStateCode(
      { condition: "Nuevo" },
      "pa_estado",
      { Nuevo: 11 },
      "MediaMarkt"
    );
    assert.equal(noFallback.mapped, false);

    const res = buildMiraklOfferCsv({
      products: [
        {
          ...sampleProducts[0]!,
          id: "p-oos-unmapped",
          stock_quantity: 0,
          attributes: { pa_estado: "Estado Antiguo Agotado" },
        },
      ],
      config: baseConfig,
      channelLabel: mmChannel.label,
      csvProfile: mmChannel.csvProfile,
    });
    assert.equal(res.summary.skipped_unmapped_condition, 1);
    assert.equal(res.productErrors.length, 0);
  });

  it("exposes exact MediaMarkt officialStates labels (11/10/8/7)", () => {
    assert.deepEqual(mmChannel.officialStates, [
      { code: 11, label: "11 — Nuevo" },
      { code: 10, label: "10 — Excelente" },
      { code: 8, label: "8 — Muy bueno" },
      { code: 7, label: "7 — Bueno" },
    ]);
  });

  it("applies configurable canon (channel default, category hierarchy, new-only exemption) and default_vat_rate", () => {
    const cfg = marketplaceConfigSchema.parse({
      ...baseConfig,
      extra_settings: {
        strike_price_type: "recommended-retail-price",
        default_canon_eur: 1.1,
        canon_new_only: true,
        default_vat_rate: "23",
        category_margins: {
          Tablets: { rate_new: 10, rate_refurbished: 10, canon_eur: 3.15 },
        },
      },
    });

    const tabletNew: ProductCatalogItem = {
      ...sampleProducts[0]!,
      id: "p-tab-new",
      sku: "MM-TAB-NEW",
      attributes: {
        pa_estado: "Nuevo",
        categories: [{ id: 20, name: "Tablets", slug: "tablets", parent: 0 }, { id: 21, name: "iPad", slug: "ipad", parent: 20 }],
      },
    };
    const phoneRefurb: ProductCatalogItem = { ...sampleProducts[1]!, id: "p-refurb-std", sku: "MM-REFURB-STD", attributes: { pa_estado: "Excelente" } };
    const res = buildMiraklOfferCsv({
      products: [tabletNew, phoneRefurb],
      config: cfg,
      storeCategories: [{ id: 20, name: "Tablets", slug: "tablets", parent_id: 0 }, { id: 21, name: "iPad", slug: "ipad", parent_id: 20 }],
      channelLabel: mmChannel.label,
      csvProfile: mmChannel.csvProfile,
    });
    const lines = res.csv.trim().split("\r\n");
    assert.equal(lines.length, 3);
    assert.equal(lines[1], "MM-TAB-NEW;8430000000001;EAN;900.00;6;11;2;3.15;23;recommended-retail-price;update");
    assert.equal(lines[2], "MM-REFURB-STD;8806094712345;EAN;500.00;4;8;2;0;23;recommended-retail-price;update");
  });

  it("allows overriding csv_profile via extra_settings without breaking standard defaults", () => {
    const overrideCfg = marketplaceConfigSchema.parse({
      channel_key: "pccomponentes",
      condition_mappings: { Nuevo: 11 },
      extra_settings: { csv_profile: "es_fiscal" },
    });
    const res = buildMiraklOfferCsv({
      products: [sampleProducts[0]!],
      config: overrideCfg,
      channelLabel: "PcComponentes",
      csvProfile: "standard",
    });
    assert.equal(res.csv.trim().split("\r\n")[0], "sku;product-id;product-id-type;price;quantity;state;leadtime-to-ship;canon;tipo-iva;update-delete");
  });
});
