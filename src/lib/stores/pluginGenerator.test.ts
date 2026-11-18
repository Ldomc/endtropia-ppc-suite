import assert from "node:assert/strict";
import test from "node:test";
import {
  buildConfiguredWooPlugin,
  escapePhpSingleQuoted,
  slugifyStoreName,
} from "./pluginGenerator.ts";
import { validateExternalStoreUrl } from "./urlSafety.ts";

test("slugifyStoreName produces clean lowercase kebab slugs", () => {
  assert.equal(slugifyStoreName("Movilines España S.L."), "movilines-espana-s-l");
  assert.equal(slugifyStoreName("  Zomvy!! "), "zomvy");
});

test("escapePhpSingleQuoted neutralizes single-quote and newline injection", () => {
  const payload = "movilines');\nsystem('id'); //";
  const escaped = escapePhpSingleQuoted(payload);
  assert.equal(escaped.includes("\n"), false);
  assert.equal(escaped, "movilines\\');system(\\'id\\'); //");
});

test("buildConfiguredWooPlugin injects all 4 constants after ABSPATH guard", () => {
  const tpl = "<?php\nif (!defined('ABSPATH')) {\n    exit;\n}\necho 'ok';\n";
  const out = buildConfiguredWooPlugin(tpl, {
    storeSlug: "zomvy",
    webhookUrl: "https://hub.endtropia.com/api/ingest/orders",
    webhookSecret: "sec_1234567890abcdef",
    feedSecret: "feed_1234567890abcdef",
  });
  assert.match(out, /define\('ET_STORE_SLUG', 'zomvy'\)/);
  assert.match(out, /define\('ET_WEBHOOK_URL', 'https:\/\/hub\.endtropia\.com\/api\/ingest\/orders'\)/);
  assert.match(out, /define\('ET_WEBHOOK_SECRET', 'sec_1234567890abcdef'\)/);
  assert.match(out, /define\('ET_FEED_SECRET', 'feed_1234567890abcdef'\)/);
});

test("validateExternalStoreUrl blocks SSRF private/loopback targets and allows public HTTPS", () => {
  assert.equal(validateExternalStoreUrl("https://movilines.com").ok, true);
  assert.equal(validateExternalStoreUrl("http://127.0.0.1:8080").ok, false);
  assert.equal(validateExternalStoreUrl("http://169.254.169.254/latest/meta-data").ok, false);
  assert.equal(validateExternalStoreUrl("http://10.0.0.5").ok, false);
  assert.equal(validateExternalStoreUrl("http://localhost:3000").ok, false);
  assert.equal(validateExternalStoreUrl("ftp://movilines.com").ok, false);
});
