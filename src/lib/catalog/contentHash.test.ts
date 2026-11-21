import assert from "node:assert/strict";
import { test } from "node:test";
import { computeProductContentHash } from "./contentHash.ts";

test("contentHash: computes deterministic sha256 regardless of number format", () => {
  const hash1 = computeProductContentHash({
    regular_price: 19.9,
    sale_price: 15.5,
    stock_quantity: 4,
    status: "publish",
  });

  const hash2 = computeProductContentHash({
    regular_price: "19.90",
    sale_price: "15.50",
    stock_quantity: 4,
    status: "PUBLISH",
  });

  assert.equal(hash1, hash2);
  assert.equal(typeof hash1, "string");
  assert.equal(hash1.length, 64);
});

test("contentHash: detects stock quantity changes", () => {
  const base = {
    regular_price: 100,
    sale_price: null,
    stock_quantity: 5,
    status: "publish",
  };

  const hashA = computeProductContentHash(base);
  const hashB = computeProductContentHash({ ...base, stock_quantity: 4 });

  assert.notEqual(hashA, hashB);
});

test("contentHash: detects price changes and discounts", () => {
  const base = {
    regular_price: 100,
    sale_price: null,
    stock_quantity: 5,
    status: "publish",
  };

  const hashWithoutSale = computeProductContentHash(base);
  const hashWithSale = computeProductContentHash({ ...base, sale_price: 89.99 });
  const hashWithNewReg = computeProductContentHash({ ...base, regular_price: 105 });

  assert.notEqual(hashWithoutSale, hashWithSale);
  assert.notEqual(hashWithoutSale, hashWithNewReg);
});

test("contentHash: handles status transitions cleanly", () => {
  const base = {
    regular_price: 50,
    sale_price: null,
    stock_quantity: 1,
    status: "publish",
  };

  const hashPublish = computeProductContentHash(base);
  const hashDraft = computeProductContentHash({ ...base, status: "draft" });

  assert.notEqual(hashPublish, hashDraft);
});
