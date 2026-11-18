import assert from "node:assert/strict";
import test from "node:test";
import { resolveSelectedStore, sanitizeNextPath } from "./redirects.ts";

test("sanitizeNextPath allows clean internal paths", () => {
  assert.equal(sanitizeNextPath("/"), "/");
  assert.equal(sanitizeNextPath("/?store=movilines"), "/?store=movilines");
  assert.equal(sanitizeNextPath("  /orders "), "/orders");
});

test("sanitizeNextPath blocks external, protocol-relative and control-char redirects", () => {
  assert.equal(sanitizeNextPath("https://evil.example"), "/");
  assert.equal(sanitizeNextPath("//evil.example/steal"), "/");
  assert.equal(sanitizeNextPath("/\\evil.example"), "/");
  assert.equal(sanitizeNextPath("/\t/evil.example"), "/");
  assert.equal(sanitizeNextPath("/\r\n/evil.example"), "/");
  assert.equal(sanitizeNextPath("javascript:alert(1)"), "/");
  assert.equal(sanitizeNextPath(null), "/");
});

test("resolveSelectedStore selects requested slug or falls back to first store", () => {
  const stores = [{ slug: "tienda-a" }, { slug: "tienda-b" }];
  assert.deepEqual(resolveSelectedStore(stores, "tienda-b"), { slug: "tienda-b" });
  assert.deepEqual(resolveSelectedStore(stores, "unknown"), { slug: "tienda-a" });
  assert.deepEqual(resolveSelectedStore(stores, null), { slug: "tienda-a" });
  assert.equal(resolveSelectedStore([], "tienda-a"), null);
});
