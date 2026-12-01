// Endtropia Hub — Native Unit Tests for Google Shopping, Meta Catalog, and OpenAI Product Feed (Isla 5C-2)

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseCapabilityFeedFilename } from "../shared/feedParsing.ts";
import { buildCatalogFeedOutput, type CatalogFeedProductItem } from "./feedBuilder.ts";
import { catalogFeedConfigInputSchema, parseCatalogFeedExtraSettings } from "./types.ts";

function makeProduct(overrides: Partial<CatalogFeedProductItem> = {}): CatalogFeedProductItem {
  return {
    id: "prod-1",
    woo_product_id: 401,
    sku: "IP15P-256-BLK",
    ean: "0195949019524",
    title: "iPhone 15 Pro 256GB - Grado A",
    description: "<p>Smartphone revisado con <b>garantía</b>.</p>",
    brand: "Apple",
    product_url: "https://tienda.test/producto/iphone-15-pro",
    image_url: "https://tienda.test/img/main.jpg",
    gallery_urls: ["https://tienda.test/img/main.jpg", "https://tienda.test/img/side.jpg"],
    product_type: "simple",
    regular_price: 900,
    sale_price: 800,
    stock_quantity: 5,
    stock_status: "instock",
    status: "publish",
    attributes: {
      pa_estado: "Como Nuevo",
      categories: [{ id: 10, name: "Móviles" }, { id: 11, name: "iPhone" }],
    },
    ...overrides,
  };
}

describe("Catalog & AI Commerce Feeds (Isla 5C-2)", () => {
  it("parses strict .xml and .jsonl hash32 capability filenames and rejects malformed inputs", () => {
    const token = "a".repeat(32);
    assert.deepEqual(parseCapabilityFeedFilename(`movilines_${token}.xml`, "xml"), {
      storeSlug: "movilines",
      token,
    });
    assert.deepEqual(parseCapabilityFeedFilename(`zomvy_${token}.jsonl`, "jsonl"), {
      storeSlug: "zomvy",
      token,
    });
    assert.equal(parseCapabilityFeedFilename(`movilines_${token}.jsonl`, "xml"), null);
    assert.equal(parseCapabilityFeedFilename("../evil.xml", "xml"), null);
    assert.equal(parseCapabilityFeedFilename("movilines_short.xml", "xml"), null);
  });

  it("emits valid RSS 2.0 XML for google_shopping with net markup, hierarchical categories, UTMs, and strict pa_estado", () => {
    const config = catalogFeedConfigInputSchema.parse({
      enabled: true,
      price_markup_pct: 0,
      extra_settings: parseCatalogFeedExtraSettings(
        {
          condition_mappings: { "como nuevo": "refurbished" },
          category_margins: {
            "10": { rate_new: 5, rate_refurbished: 10 },
            "11": { rate_new: 8, rate_refurbished: 15 },
          },
          shipping_cost_eur: 4.95,
          free_shipping_threshold_eur: 900,
          strip_title_after_dash: true,
        },
        "google_shopping"
      ),
    });

    const result = buildCatalogFeedOutput({
      channelKey: "google_shopping",
      storeName: "Movilines",
      storeBaseUrl: "https://movilines.com",
      storeCategories: [
        { id: 10, name: "Móviles", slug: "moviles", parent_id: 0 },
        { id: 11, name: "iPhone", slug: "iphone", parent_id: 10 },
      ],
      products: [
        makeProduct(),
        makeProduct({ id: "unmapped", sku: "UNMAP", attributes: { pa_estado: "Desconocido" } }),
        makeProduct({ id: "parent-var", sku: "VAR", product_type: "variable" }),
        makeProduct({ id: "low-stock", sku: "LOW", stock_quantity: 2 }),
      ],
      activeReservations: { "low-stock": 2 },
      config,
    });

    assert.equal(result.contentType, "application/xml; charset=utf-8");
    assert.equal(result.stats.exported, 1);
    assert.equal(result.stats.skippedUnmappedCondition, 1);
    assert.equal(result.stats.skippedVariable, 1);
    assert.equal(result.stats.skippedOutOfStock, 1);

    assert.match(result.body, /xmlns:g="http:\/\/base\.google\.com\/ns\/1\.0"/);
    assert.match(result.body, /<g:title>iPhone 15 Pro 256GB<\/g:title>/);
    // Google Shopping always emits exact WooCommerce PVP (0% markup) to prevent Merchant Center price mismatch
    assert.match(result.body, /<g:price>900\.00 EUR<\/g:price>/);
    assert.match(result.body, /<g:sale_price>800\.00 EUR<\/g:sale_price>/);
    assert.match(result.body, /<g:condition>refurbished<\/g:condition>/);
    assert.match(result.body, /<g:additional_image_link>https:\/\/tienda\.test\/img\/side\.jpg<\/g:additional_image_link>/);
    assert.match(result.body, /utm_source=google&amp;utm_medium=shopping/);
    assert.match(result.body, /<g:price>4\.95 EUR<\/g:price>/);
  });

  it("emits out_of_stock when emit_out_of_stock=true and resolves hierarchical category_google_categories", () => {
    const config = catalogFeedConfigInputSchema.parse({
      enabled: true,
      extra_settings: parseCatalogFeedExtraSettings(
        {
          condition_mappings: { "como nuevo": "refurbished" },
          emit_out_of_stock: true,
          google_product_category: "GlobalFallback",
          category_google_categories: { "10": "267", "11": "Smartphones Apple" },
        },
        "google_shopping"
      ),
    });

    const result = buildCatalogFeedOutput({
      channelKey: "google_shopping",
      storeName: "Movilines",
      storeBaseUrl: "https://movilines.com",
      storeCategories: [
        { id: 10, name: "Móviles", slug: "moviles", parent_id: 0 },
        { id: 11, name: "iPhone", slug: "iphone", parent_id: 10 },
        { id: 12, name: "Samsung", slug: "samsung", parent_id: 10 },
      ],
      products: [
        makeProduct({ id: "oos-1", sku: "OOS-1", stock_quantity: 0, stock_status: "outofstock" }),
        makeProduct({
          id: "parent-inherit",
          sku: "SAM-1",
          attributes: { pa_estado: "Como Nuevo", categories: [{ id: 12, name: "Samsung" }] },
        }),
      ],
      config,
    });

    assert.equal(result.stats.exported, 2);
    assert.match(result.body, /<g:availability>out_of_stock<\/g:availability>/);
    assert.match(result.body, /<g:google_product_category>Smartphones Apple<\/g:google_product_category>/);
    assert.match(result.body, /<g:google_product_category>267<\/g:google_product_category>/);
  });

  it("emits valid JSONL lines for openai_feed and respects overrides & safety stock", () => {
    const config = catalogFeedConfigInputSchema.parse({
      enabled: true,
      price_markup_pct: 5,
      round_strategy: "99",
      extra_settings: parseCatalogFeedExtraSettings(
        {
          condition_mappings: { nuevo: "new" },
          enable_checkout: true,
          shipping_cost_eur: 5,
        },
        "openai_feed"
      ),
    });

    const result = buildCatalogFeedOutput({
      channelKey: "openai_feed",
      storeName: "Zomvy",
      storeBaseUrl: "https://zomvy.com",
      products: [
        makeProduct({
          id: "ok-1",
          sku: "ZMV-1",
          regular_price: 200,
          sale_price: null,
          stock_quantity: 4,
          attributes: { pa_estado: "Nuevo" },
        }),
        makeProduct({ id: "paused-1", sku: "PAUSED", attributes: { pa_estado: "Nuevo" } }),
      ],
      overrides: {
        "ok-1": { product_id: "ok-1", custom_title: "Título AI Personalizado", custom_price: 249.99, safety_stock: 1 },
        "paused-1": { product_id: "paused-1", publish_status: "paused" },
      },
      config,
    });

    assert.equal(result.contentType, "application/x-ndjson; charset=utf-8");
    assert.equal(result.stats.exported, 1);
    const lines = result.body.split("\n").filter(Boolean);
    assert.equal(lines.length, 1);
    const obj = JSON.parse(lines[0]!) as Record<string, unknown>;
    assert.equal(obj.is_eligible_search, true);
    assert.equal(obj.is_eligible_checkout, true);
    assert.equal(obj.item_id, "ZMV-1");
    assert.equal(obj.title, "Título AI Personalizado");
    assert.equal(obj.price, "249.99 EUR");
    assert.equal(obj.availability, "in_stock");
    assert.equal(obj.condition, "new");
    assert.equal(obj.seller_name, "Zomvy");
    assert.deepEqual(obj.target_countries, ["ES"]);
    assert.equal(obj.store_country, "ES");
    assert.equal(obj.image_url, "https://tienda.test/img/main.jpg");
    assert.deepEqual(obj.additional_image_urls, ["https://tienda.test/img/side.jpg"]);
    assert.equal(obj.shipping_price, "5.00 EUR");
    assert.match(String(obj.url), /utm_source=chatgpt/);
  });

  it("emits Meta Commerce availability with spaces and exact PVP (0% markup)", () => {
    const config = catalogFeedConfigInputSchema.parse({
      enabled: true,
      price_markup_pct: 12,
      extra_settings: parseCatalogFeedExtraSettings(
        {
          condition_mappings: { nuevo: "new" },
          emit_out_of_stock: true,
        },
        "meta_catalog"
      ),
    });

    const result = buildCatalogFeedOutput({
      channelKey: "meta_catalog",
      storeName: "Movilines",
      storeBaseUrl: "https://movilines.com",
      products: [
        makeProduct({
          id: "m-1",
          sku: "M1",
          regular_price: 500,
          sale_price: null,
          description: "",
          short_description: "",
          gallery_urls: ["https://tienda.test/img/1.jpg", "https://tienda.test/img/2.jpg"],
          attributes: { pa_estado: "Nuevo" },
        }),
        makeProduct({
          id: "m-2",
          sku: "M2",
          regular_price: 400,
          sale_price: null,
          stock_quantity: 0,
          stock_status: "outofstock",
          attributes: { pa_estado: "Nuevo" },
        }),
      ],
      config,
    });

    assert.equal(result.stats.exported, 2);
    assert.match(result.body, /<g:availability>in stock<\/g:availability>/);
    assert.match(result.body, /<g:availability>out of stock<\/g:availability>/);
    assert.match(result.body, /<g:price>500\.00 EUR<\/g:price>/);
    assert.match(result.body, /<g:additional_image_link>https:\/\/tienda\.test\/img\/1\.jpg,https:\/\/tienda\.test\/img\/2\.jpg<\/g:additional_image_link>/);
    assert.match(result.body, /<g:shipping>ES::Estandar:0\.00 EUR<\/g:shipping>/);
    assert.match(result.body, /Disponible en Movilines<\/g:description>/);
    assert.doesNotMatch(result.body, /<g:identifier_exists>/);
  });
});
