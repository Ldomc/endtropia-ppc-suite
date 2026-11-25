import test from "node:test";
import assert from "node:assert/strict";
import {
  buildIdealoXmlFeed,
  escapeXml,
  formatIdealoTitle,
  sanitizeIdealoUrl,
  stripHtml,
  type IdealoProductItem,
} from "./feedBuilder.ts";
import { idealoConfigInputSchema } from "./types.ts";

function makeProduct(overrides: Partial<IdealoProductItem> = {}): IdealoProductItem {
  return {
    id: "prod-1",
    woo_product_id: 1001,
    sku: "SAM-S25-256",
    ean: "8806091234567",
    title: "Samsung Galaxy S25 256GB",
    description: "<p>Smartphone <strong>5G</strong> &amp; pantalla AMOLED</p>",
    brand: "Samsung",
    product_url: "https://zomvy.com/producto/samsung-s25",
    image_url: "https://zomvy.com/img/s25.jpg",
    product_type: "simple",
    regular_price: 799,
    sale_price: 699,
    stock_quantity: 5,
    stock_status: "instock",
    status: "publish",
    attributes: {
      pa_estado: "Nuevo",
      categories: [
        { id: 10, name: "Dispositivos", slug: "dispositivos", parent: 0 },
        { id: 15, name: "Smartphones", slug: "smartphones", parent: 10 },
      ],
      channel_eans: { ean_idealo: "8806099999999" },
    },
    ...overrides,
  };
}

test("escapeXml and stripHtml sanitize special chars and HTML tags", () => {
  assert.equal(escapeXml('A & B <tag> "ok"'), "A &amp; B &lt;tag&gt; &quot;ok&quot;");
  assert.equal(stripHtml("<p>Hola&nbsp;<b>mundo</b>\n&amp; más</p>"), "Hola mundo & más");
});

test("buildIdealoXmlFeed generates expected XML with Click Tracker URL and free shipping threshold", () => {
  const config = idealoConfigInputSchema.parse({
    enabled: true,
    extra_settings: {
      shipping_cost_eur: 7.44,
      free_shipping_threshold_eur: 100,
      delivery_time: "24/48h",
      use_click_tracker: true,
    },
  });

  const cheapProduct = makeProduct({
    id: "prod-2",
    woo_product_id: 1002,
    sku: "CASE-01",
    title: "iPhone 16 128GB - Reacondicionado Excelente",
    regular_price: 49.9,
    sale_price: null,
    attributes: { pa_estado: "Excelente", categories: [{ id: 15, name: "Smartphones", slug: "smartphones" }] },
  });

  const result = buildIdealoXmlFeed({
    storeSlug: "zomvy",
    appBaseUrl: "https://hub.endtropia.com/",
    products: [makeProduct({ title: "Samsung Galaxy S25 256GB - Precintado" }), cheapProduct],
    config,
  });

  assert.equal(result.stats.exported, 2);
  assert.match(result.xml, /<title>Samsung Galaxy S25 256GB<\/title>/);
  assert.match(result.xml, /<title>iPhone 16 128GB - Reacondicionado Excelente<\/title>/);
  assert.match(result.xml, /<link>https:\/\/hub\.endtropia\.com\/c\/idealo\/zomvy\/prod-1<\/link>/);
  assert.match(result.xml, /<price>799\.00 EUR<\/price>/);
  assert.match(result.xml, /<sales_price>699\.00<\/sales_price>/);
  assert.match(result.xml, /<Ean>8806099999999<\/Ean>/);
  assert.match(result.xml, /<Ean_2>8806091234567<\/Ean_2>/);
  assert.match(result.xml, /<deliveryCosts>0<\/deliveryCosts>/);
  assert.match(result.xml, /<deliveryCosts>7\.44<\/deliveryCosts>/);
  assert.match(result.xml, /<conditionType>AS_NEW<\/conditionType>/);
  assert.match(result.xml, /<condition>EXCELLENT<\/condition>/);
});

test("sanitizeIdealoUrl strips forbidden Idealo URL chars and formatIdealoTitle trims after dash", () => {
  assert.equal(sanitizeIdealoUrl("https://zomvy.com/img;1\\a%2Fb\0.jpg"), "https://zomvy.com/img1/a/b.jpg");
  assert.equal(formatIdealoTitle("iPhone 17 Pro - Reacondicionado", true), "iPhone 17 Pro");
  assert.equal(formatIdealoTitle("iPhone 17 Pro - Reacondicionado", false), "iPhone 17 Pro - Reacondicionado");
});

test("buildIdealoXmlFeed excludes states marked with exclude=true", () => {
  const config = idealoConfigInputSchema.parse({
    enabled: true,
    extra_settings: {
      condition_mappings_idealo: {
        Nuevo: { conditionType: "NEW", condition: "", exclude: false, stripTitleAfterDash: true },
        Aceptable: { conditionType: "USED", condition: "ACCEPTABLE", exclude: true, stripTitleAfterDash: false },
      },
    },
  });

  const result = buildIdealoXmlFeed({
    storeSlug: "zomvy",
    appBaseUrl: "https://hub.endtropia.com",
    products: [
      makeProduct({ id: "p-ok", attributes: { pa_estado: "Nuevo" } }),
      makeProduct({ id: "p-skip", attributes: { pa_estado: "Aceptable" } }),
    ],
    config,
  });

  assert.equal(result.stats.exported, 1);
  assert.equal(result.stats.skippedExcludedCondition, 1);
});

test("buildIdealoXmlFeed excludes variable parents, out-of-stock, reservations and excluded categories", () => {
  const config = idealoConfigInputSchema.parse({
    enabled: true,
    category_filter_mode: "exclude",
    selected_categories: ["accesorios"],
    min_stock_threshold: 1,
  });

  const result = buildIdealoXmlFeed({
    storeSlug: "zomvy",
    appBaseUrl: "https://hub.endtropia.com",
    products: [
      makeProduct({ id: "var-parent", product_type: "variable" }),
      makeProduct({ id: "reserved-out", stock_quantity: 2 }),
      makeProduct({
        id: "cat-excluded",
        attributes: { categories: [{ id: 99, name: "Accesorios", slug: "accesorios" }] },
      }),
      makeProduct({ id: "valid-item", stock_quantity: 3 }),
    ],
    activeReservations: { "reserved-out": 2 },
    config,
  });

  assert.equal(result.stats.exported, 1);
  assert.equal(result.stats.skippedVariable, 1);
  assert.equal(result.stats.skippedOutOfStock, 1);
  assert.equal(result.stats.skippedCategory, 1);
  assert.match(result.xml, /\/c\/idealo\/zomvy\/valid-item/);
});

test("buildIdealoXmlFeed appends UTMs directly when use_click_tracker is disabled", () => {
  const config = idealoConfigInputSchema.parse({
    enabled: true,
    extra_settings: {
      use_click_tracker: false,
      utm_source: "idealo",
      utm_medium: "cpc",
      utm_campaign: "comparador",
    },
  });

  const result = buildIdealoXmlFeed({
    storeSlug: "zomvy",
    appBaseUrl: "https://hub.endtropia.com",
    products: [makeProduct({ product_url: "https://zomvy.com/?p=1001" })],
    config,
  });

  assert.match(
    result.xml,
    /<link>https:\/\/zomvy\.com\/\?p=1001&amp;utm_source=idealo&amp;utm_medium=cpc&amp;utm_campaign=comparador<\/link>/
  );
});
