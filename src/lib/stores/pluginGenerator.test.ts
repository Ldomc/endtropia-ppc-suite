import assert from "node:assert/strict";
import test from "node:test";
import { getWooConnectorTemplate } from "./connectorTemplate.ts";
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

test("buildConfiguredWooPlugin does not expand JS replace $ patterns in secrets", () => {
  const tpl = "<?php\n// header 'quote'\nif (!defined('ABSPATH')) {\n    exit;\n}\necho 'ok';\n";
  const out = buildConfiguredWooPlugin(tpl, {
    storeSlug: "zomvy",
    webhookUrl: "https://hub.endtropia.com/api/ingest/orders",
    webhookSecret: "sec_$$_1234567890",
    feedSecret: "feed_$&_$`_$$_123456",
  });
  assert.ok(out.includes("define('ET_FEED_SECRET', 'feed_$&_$`_$$_123456');"));
  assert.ok(out.includes("define('ET_WEBHOOK_SECRET', 'sec_$$_1234567890');"));
});

test("validateExternalStoreUrl blocks SSRF private/loopback/IPv6-mapped/Docker targets", () => {
  assert.equal(validateExternalStoreUrl("https://movilines.com").ok, true);
  assert.equal(validateExternalStoreUrl("http://127.0.0.1:8080").ok, false);
  assert.equal(validateExternalStoreUrl("http://169.254.169.254/latest/meta-data").ok, false);
  assert.equal(validateExternalStoreUrl("http://10.0.0.5").ok, false);
  assert.equal(validateExternalStoreUrl("http://localhost:3000").ok, false);
  assert.equal(validateExternalStoreUrl("http://[::ffff:127.0.0.1]/").ok, false);
  assert.equal(validateExternalStoreUrl("http://[::ffff:169.254.169.254]/").ok, false);
  assert.equal(validateExternalStoreUrl("http://[::]/").ok, false);
  assert.equal(validateExternalStoreUrl("http://portainer:9000").ok, false);
  assert.equal(validateExternalStoreUrl("http://100.64.0.1").ok, false);
  assert.equal(validateExternalStoreUrl("https://user:pass@movilines.com").ok, false);
  assert.equal(validateExternalStoreUrl("ftp://movilines.com").ok, false);
});

test("endtropia-woo-connector template captures and propagates raw click_id tokens", async () => {
  const php = await getWooConnectorTemplate();

  // 1. Detects raw click tokens
  assert.ok(php.includes("$_GET['gclid']"));
  assert.ok(php.includes("$_GET['gbraid']"));
  assert.ok(php.includes("$_GET['wbraid']"));
  assert.ok(php.includes("$_GET['fbclid']"));

  // 2. Persists to WooCommerce session
  assert.ok(php.includes("WC()->session->set('et_click_id'"));
  assert.ok(php.includes("WC()->session->set('et_click_id_type'"));

  // 3. Saves to order meta
  assert.ok(php.includes("$order->update_meta_data('_et_click_id'"));
  assert.ok(php.includes("$order->update_meta_data('_et_click_id_type'"));

  // 4. Transmits in webhook payloads and REST feed
  assert.ok(php.includes("'click_id'             => $click_id ?: null"));
  assert.ok(php.includes("'click_id_type'        => $click_id_type ?: null"));

  // 5. Includes idempotent marketplace order-create endpoint (v3.6.1)
  assert.ok(php.includes("register_rest_route('endtropia/v1', '/order-create'"));
  assert.ok(php.includes("_et_marketplace_order_id"));
  assert.ok(php.includes("calculate_totals(true)"));
  assert.ok(php.includes("wc_maybe_reduce_stock_levels"));
  assert.ok(php.includes("updated_stocks"));

  // 6. Supports whitelisted stock_status filter in catalog-feed
  assert.ok(php.includes("get_param('stock_status')"));
  assert.ok(php.includes("['instock', 'outofstock', 'onbackorder']"));
  assert.ok(php.includes("lookup.stock_status IN"));
});
