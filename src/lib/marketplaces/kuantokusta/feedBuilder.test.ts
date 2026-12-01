import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildKuantoKustaXmlFeed,
  parseKuantoKustaFeedFilename,
  type KuantoKustaProductItem,
} from "./feedBuilder.ts";
import {
  computeEffectiveKuantoKustaPct,
  kuantoKustaConfigInputSchema,
} from "./types.ts";

function makeProduct(overrides: Partial<KuantoKustaProductItem> = {}): KuantoKustaProductItem {
  return {
    id: "prod-1",
    woo_product_id: 12345,
    sku: "IPH15-128",
    ean: "0194253408017",
    title: "iPhone 15 128GB - Negro",
    description: "<p>Teléfono libre &amp; garantía</p>",
    brand: "Apple",
    product_url: "https://zomvy.com/producto/iphone-15/",
    image_url: "https://zomvy.com/img/iphone15.jpg",
    product_type: "simple",
    regular_price: 500,
    sale_price: 450,
    stock_quantity: 5,
    stock_status: "instock",
    status: "publish",
    attributes: {
      pa_estado: "Nuevo",
      categories: [
        { id: 10, name: "Dispositivos", slug: "dispositivos", parent: 0 },
        { id: 20, name: "Smartphones", slug: "smartphones", parent: 10 },
      ],
      channel_eans: { ean_kuantokusta: "0194253409999" },
    },
    ...overrides,
  };
}

describe("KuantoKusta effective commission & net gross-up", () => {
  it("computes MKP/DUO + BNPL + VAT effective commission cleanly", () => {
    assert.equal(computeEffectiveKuantoKustaPct(7, false, 0), 7);
    assert.equal(computeEffectiveKuantoKustaPct(7, true, 0), 8);
    assert.equal(computeEffectiveKuantoKustaPct(7, true, 23), 9.84);
    assert.equal(computeEffectiveKuantoKustaPct(4.5, false, 21), 5.445);
    assert.equal(computeEffectiveKuantoKustaPct(0, false, 23), 0);
  });

  it("applies net commission gross-up PVP/(1-pct/100) to regular and sale prices with category inheritance", () => {
    const config = kuantoKustaConfigInputSchema.parse({
      enabled: true,
      price_markup_pct: 13,
      price_strategy: "prefer_sale",
      round_strategy: "exact",
      extra_settings: {
        tariff_plan: "mkp",
        include_bnpl: false,
        commission_vat_pct: 0,
        shipping_cost_eur: 7.44,
        free_shipping_threshold_eur: 100,
        delivery_time: "2",
        id_suffix: "",
        default_family: "Dispositivos",
        category_margins: {
          Dispositivos: { rate_new: 7, rate_refurbished: 9 },
        },
        condition_mappings_kk: {
          nuevo: { condition: "Nuevo", is_new: true, exclude: false, stripTitleAfterDash: true },
          "como nuevo": { condition: "Grade A", is_new: false, exclude: false, stripTitleAfterDash: false },
        },
      },
    });

    const storeCategories = [
      { id: 10, name: "Dispositivos", slug: "dispositivos", parent_id: 0 },
      { id: 20, name: "Smartphones", slug: "smartphones", parent_id: 10 },
    ];

    const newProd = makeProduct();
    const refurbProd = makeProduct({
      id: "prod-2",
      woo_product_id: 54321,
      regular_price: 100,
      sale_price: null,
      attributes: {
        pa_estado: "Como Nuevo",
        categories: [{ id: 20, name: "Smartphones", slug: "smartphones", parent: 10 }],
      },
    });

    const { xml, stats } = buildKuantoKustaXmlFeed({
      storeBaseUrl: "https://zomvy.com",
      products: [newProd, refurbProd],
      storeCategories,
      config,
    });

    assert.equal(stats.exported, 2);
    // New phone inherits Dispositivos rate_new=7%: 500/(1-0.07)=537.63, 450/(1-0.07)=483.87
    assert.ok(xml.includes("<id>12345</id>"));
    assert.ok(xml.includes("<title>iPhone 15 128GB</title>")); // stripTitleAfterDash on Nuevo
    assert.ok(xml.includes("<price>537.63 EUR</price>"));
    assert.ok(xml.includes("<sales_price>483.87</sales_price>"));
    assert.ok(xml.includes("<Ean>0194253409999</Ean>")); // channel_eans.ean_kuantokusta priority
    assert.ok(xml.includes("<family>Dispositivos/Smartphones</family>"));
    assert.ok(xml.includes("<deliveryCosts>0</deliveryCosts>")); // >= 100 EUR
    assert.ok(xml.includes("utm_source=kuantokusta&amp;utm_medium=cpa&amp;utm_campaign=kuantokusta"));

    // Refurb phone inherits Dispositivos rate_refurbished=9%: 100/(1-0.09)=109.89
    assert.ok(xml.includes("<id>54321</id>"));
    assert.ok(xml.includes("<condition>Grade A</condition>"));
    assert.ok(xml.includes("<price>109.89 EUR</price>"));
    assert.ok(xml.includes("<sales_price></sales_price>"));
  });
});

describe("KuantoKusta strict filtering, id_suffix, stock reservations and capability filename", () => {
  it("omits unmapped conditions, variable parents, and depleted stock after reservations", () => {
    const config = kuantoKustaConfigInputSchema.parse({
      enabled: true,
      price_markup_pct: 10,
      min_stock_threshold: 1,
      extra_settings: {
        id_suffix: "001",
        shipping_cost_eur: 9,
        free_shipping_threshold_eur: 150,
        condition_mappings_kk: {
          Nuevo: { condition: "Nuevo", is_new: true, exclude: false, stripTitleAfterDash: false },
          Desguace: { condition: "Used", is_new: false, exclude: true, stripTitleAfterDash: false },
        },
      },
    });

    const { xml, stats } = buildKuantoKustaXmlFeed({
      products: [
        makeProduct({ id: "p-ok", woo_product_id: 99, regular_price: 80, sale_price: null, stock_quantity: 3 }),
        makeProduct({ id: "p-var", product_type: "variable" }),
        makeProduct({ id: "p-unmapped", attributes: { pa_estado: "Grado Z" } }),
        makeProduct({ id: "p-excl", attributes: { pa_estado: "Desguace" } }),
        makeProduct({ id: "p-res", stock_quantity: 2 }),
      ],
      activeReservations: { "p-res": 2, "p-ok": 1 },
      config,
    });

    assert.equal(stats.exported, 1);
    assert.equal(stats.skippedVariable, 1);
    assert.equal(stats.skippedUnmappedCondition, 1);
    assert.equal(stats.skippedExcludedCondition, 1);
    assert.equal(stats.skippedOutOfStock, 1);
    assert.ok(xml.includes("<id>99001</id>"));
    assert.ok(xml.includes("<stock>2</stock>"));
    assert.ok(xml.includes("<deliveryCosts>9</deliveryCosts>"));
  });

  it("parses strict hash32 capability feed filenames and rejects malformed inputs", () => {
    const token = "a1b2c3d4e5f60718293a4b5c6d7e8f90";
    assert.deepEqual(parseKuantoKustaFeedFilename(`zomvy_${token}.xml`), {
      storeSlug: "zomvy",
      token,
    });
    assert.equal(parseKuantoKustaFeedFilename("zomvy_short.xml"), null);
    assert.equal(parseKuantoKustaFeedFilename(`../etc_${token}.xml`), null);
    assert.equal(parseKuantoKustaFeedFilename(`zomvy_${token}.csv`), null);
    assert.equal(kuantoKustaConfigInputSchema.parse({}).extra_settings.kms_environment, "prod");
  });
});
