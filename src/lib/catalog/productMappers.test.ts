import assert from "node:assert/strict";
import { test } from "node:test";
import { sanitizeCatalogItem } from "./productMappers.ts";

test("productMappers: generates synthetic SKU when raw SKU is empty or missing", () => {
  const itemNoSku = sanitizeCatalogItem({
    woo_product_id: 4201,
    title: "Pantalla OLED iPhone",
    sku: "",
  });
  assert.equal(itemNoSku.sku, "WC-4201");

  const itemNullSku = sanitizeCatalogItem({
    woo_product_id: 4202,
    title: "Batería Samsung",
    sku: null,
  });
  assert.equal(itemNullSku.sku, "WC-4202");

  const itemWithSku = sanitizeCatalogItem({
    woo_product_id: 4203,
    title: "Cargador 20W",
    sku: "  ACC-CHG-20W  ",
  });
  assert.equal(itemWithSku.sku, "ACC-CHG-20W");
});

test("productMappers: cleans HTML tags from title and handles price types safely", () => {
  const item = sanitizeCatalogItem({
    woo_product_id: 100,
    title: "<strong>Funda Pro</strong> - <em>Azul</em>",
    regular_price: "29.99",
    sale_price: "19.99",
    stock_quantity: "12",
  });

  assert.equal(item.title, "Funda Pro - Azul");
  assert.equal(item.regular_price, 29.99);
  assert.equal(item.sale_price, 19.99);
  assert.equal(item.stock_quantity, 12);
  assert.equal(item.stock_status, "instock");
  assert.equal(typeof item.content_hash, "string");
  assert.equal(item.content_hash.length, 64);
});

test("productMappers: ignores sale_price if greater than or equal to regular_price", () => {
  const item = sanitizeCatalogItem({
    woo_product_id: 101,
    title: "Cable Lightning",
    regular_price: 15,
    sale_price: 20, // Nonsensical sale price
  });

  assert.equal(item.sale_price, null);
});

test("productMappers: correctly preserves product_type and condition", () => {
  const refurbishedItem = sanitizeCatalogItem({
    woo_product_id: 200,
    title: "iPad Air 4 Reacondicionado",
    condition: "refurbished",
    product_type: "variation",
    parent_id: 199,
  });

  assert.equal(refurbishedItem.condition, "refurbished");
  assert.equal(refurbishedItem.product_type, "variation");
  assert.equal(refurbishedItem.parent_id, 199);
});

test("productMappers: preserves categories, channel_eans, and pa_* attributes", () => {
  const item = sanitizeCatalogItem({
    woo_product_id: 300,
    title: "iPhone 15 Pro Max 256GB Azul",
    categories: [{ id: 10, name: "Smartphones", slug: "smartphones" }],
    channel_eans: {
      pccomponentes: "843000000001",
      mediamarkt: "843000000002",
    },
    attributes: {
      pa_estado: "Excelente",
      pa_almacenamiento: "256 GB",
      pa_color: "Azul Titanio",
    },
  });

  assert.equal(item.attributes.pa_estado, "Excelente");
  assert.equal(item.attributes.pa_almacenamiento, "256 GB");
  assert.deepEqual(item.attributes.categories, [{ id: 10, name: "Smartphones", slug: "smartphones" }]);
  assert.deepEqual(item.attributes.channel_eans, {
    pccomponentes: "843000000001",
    mediamarkt: "843000000002",
  });
});
