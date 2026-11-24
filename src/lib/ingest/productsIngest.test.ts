// Endtropia Hub — Product Ingest Unit Tests
import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeProductsPayload, parseAndSanitizeIncomingProducts } from "./productsIngest.ts";

test("productsIngest: normalizeProductsPayload handles single, array, and wrapped payloads", () => {
  const single = { woo_product_id: 101, title: "iPhone 15" };
  assert.equal(normalizeProductsPayload(single).length, 1);

  const arr = [{ woo_product_id: 101 }, { woo_product_id: 102 }];
  assert.equal(normalizeProductsPayload(arr).length, 2);

  const wrapped = { products: [{ woo_product_id: 101 }] };
  assert.equal(normalizeProductsPayload(wrapped).length, 1);

  assert.equal(normalizeProductsPayload(null).length, 0);
});

test("productsIngest: parseAndSanitizeIncomingProducts parses valid item and preserves categories", () => {
  const payload = [
    {
      woo_product_id: 5050,
      title: "Samsung Galaxy S24 Ultra",
      sku: "SAM-S24U",
      regular_price: 1299.99,
      stock_quantity: 12,
      categories: [
        { id: 150, name: "Smartphones", slug: "smartphones" },
        { id: 15, name: "Telefonía", slug: "telefonia" },
      ],
      client_slug: "movilines",
    },
  ];

  const res = parseAndSanitizeIncomingProducts(payload);
  assert.equal(res.success, true);
  assert.equal(res.clientSlug, "movilines");
  assert.equal(res.products.length, 1);

  const product = res.products[0]!;
  assert.equal(product.woo_product_id, 5050);
  assert.equal(product.sku, "SAM-S24U");
  assert.equal(product.regular_price, 1299.99);
  assert.equal(product.stock_quantity, 12);
  assert.deepEqual(product.attributes.categories, [
    { id: 150, name: "Smartphones", slug: "smartphones" },
    { id: 15, name: "Telefonía", slug: "telefonia" },
  ]);
});

test("productsIngest: fails on invalid product ID", () => {
  const payload = [{ woo_product_id: -1, title: "Bad Product" }];
  const res = parseAndSanitizeIncomingProducts(payload);
  assert.equal(res.success, false);
  assert.ok(res.error);
});
