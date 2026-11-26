// Endtropia Hub — Pure SQL Compiler Unit Tests
// Verifies parameterized PostgREST filters, .or(), .not("in"), upserts, RPCs, and SQL injection guards

import assert from "node:assert/strict";
import test from "node:test";
import {
  assertIdentifier,
  compileInsertOrUpsertSql,
  compileOrderClause,
  compileRpcSql,
  compileWhereClause,
  parseSelectColumns,
} from "./sqlCompiler.ts";

test("compileWhereClause handles standard filters, empty IN, and NOT IN safely", () => {
  const params: unknown[] = [];
  const where = compileWhereClause(
    [
      { op: "eq", column: "store_id", value: "s-1" },
      { op: "gte", column: "ordered_at", value: "2026-11-01T00:00:00Z" },
      { op: "is", column: "accepted_at", value: null },
      { op: "in", column: "status", value: ["processing", "completed"] },
      { op: "not_in", column: "status", value: "(failed,cancelled,refunded)" },
    ],
    params
  );

  assert.equal(
    where,
    ' WHERE "store_id" = $1 AND "ordered_at" >= $2 AND "accepted_at" IS NULL AND "status" = ANY($3) AND ("status" IS NULL OR NOT ("status" = ANY($4)))'
  );
  assert.deepEqual(params, [
    "s-1",
    "2026-11-01T00:00:00Z",
    ["processing", "completed"],
    ["failed", "cancelled", "refunded"],
  ]);

  const emptyInParams: unknown[] = [];
  assert.equal(
    compileWhereClause([{ op: "in", column: "id", value: [] }], emptyInParams),
    " WHERE FALSE"
  );
  assert.deepEqual(emptyInParams, []);
});

test("compileWhereClause parses .or() expressions for products and orders search", () => {
  const params1: unknown[] = [];
  const where1 = compileWhereClause(
    [{ op: "or", column: "", value: "title.ilike.%iphone%,sku.ilike.%iphone%,ean.ilike.%iphone%" }],
    params1
  );
  assert.equal(
    where1,
    ' WHERE ("title" ILIKE $1 OR "sku" ILIKE $2 OR "ean" ILIKE $3)'
  );
  assert.deepEqual(params1, ["%iphone%", "%iphone%", "%iphone%"]);

  const params2: unknown[] = [];
  const where2 = compileWhereClause(
    [{ op: "or", column: "", value: "id.eq.123,woo_order_id.eq.123" }],
    params2
  );
  assert.equal(where2, ' WHERE ("id" = $1 OR "woo_order_id" = $2)');
  assert.deepEqual(params2, ["123", "123"]);
});

test("compileInsertOrUpsertSql generates ON CONFLICT DO UPDATE and serializes jsonb vs text[]", () => {
  const { sql, values } = compileInsertOrUpsertSql({
    table: "store_marketplace_configs",
    rows: [
      {
        store_id: "s-1",
        channel_key: "mediamarkt",
        ean_priority: ["ean_mediamarkt", "ean"],
        extra_settings: { strike_price_type: "recommended-retail-price" },
      },
    ],
    onConflict: "store_id,channel_key",
    returningCols: parseSelectColumns("store_id, channel_key"),
  });

  assert.equal(
    sql,
    'INSERT INTO public."store_marketplace_configs" ("store_id", "channel_key", "ean_priority", "extra_settings") VALUES ($1, $2, $3, $4) ON CONFLICT ("store_id", "channel_key") DO UPDATE SET "ean_priority" = EXCLUDED."ean_priority", "extra_settings" = EXCLUDED."extra_settings" RETURNING "store_id", "channel_key"'
  );
  assert.deepEqual(values, [
    "s-1",
    "mediamarkt",
    ["ean_mediamarkt", "ean"],
    '{"strike_price_type":"recommended-retail-price"}',
  ]);
});

test("compileRpcSql binds named parameters and serializes jsonb arrays", () => {
  const { sql, values } = compileRpcSql("reserve_stock_for_marketplace_order", {
    p_store_id: "s-1",
    p_channel_key: "pccomponentes",
    p_order_reference: "ORD-1",
    p_items: [{ product_id: "p-1", quantity: 2 }],
    p_ttl_minutes: 120,
  });

  assert.equal(
    sql,
    'SELECT * FROM public."reserve_stock_for_marketplace_order"("p_store_id" := $1, "p_channel_key" := $2, "p_order_reference" := $3, "p_items" := $4, "p_ttl_minutes" := $5)'
  );
  assert.deepEqual(values, [
    "s-1",
    "pccomponentes",
    "ORD-1",
    '[{"product_id":"p-1","quantity":2}]',
    120,
  ]);
});

test("assertIdentifier and compileOrderClause reject SQL injection attempts", () => {
  assert.throws(() => assertIdentifier('orders"; DROP TABLE stores; --'), /Invalid SQL/);
  assert.throws(() => parseSelectColumns("id, title; DELETE FROM products"), /Invalid SQL/);
  assert.throws(
    () => compileWhereClause([{ op: "or", column: "", value: "id;DROP.eq.1" }], []),
    /Invalid SQL/
  );
  assert.equal(
    compileOrderClause([
      { column: "ordered_at", ascending: false },
      { column: "id", ascending: true },
    ]),
    ' ORDER BY "ordered_at" DESC, "id" ASC'
  );
});
