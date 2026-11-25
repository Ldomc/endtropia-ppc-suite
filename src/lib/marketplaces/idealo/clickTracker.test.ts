import test from "node:test";
import assert from "node:assert/strict";
import { aggregateClickAudit, buildSafeRedirectUrl, hashClickIp, isLikelyBot } from "./clickTracker.ts";

test("isLikelyBot detects crawlers, previews, empty UAs and HEAD requests", () => {
  assert.equal(isLikelyBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), true);
  assert.equal(isLikelyBot("WhatsApp/2.23.20.0"), true);
  assert.equal(isLikelyBot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)", "HEAD"), true);
  assert.equal(isLikelyBot(""), true);
  assert.equal(
    isLikelyBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36"),
    false
  );
});

test("hashClickIp returns deterministic 32-char hash and null for empty IP", () => {
  const h1 = hashClickIp("83.45.12.9", "salt-a");
  const h2 = hashClickIp("83.45.12.9", "salt-a");
  const h3 = hashClickIp("83.45.12.9", "salt-b");
  assert.equal(h1?.length, 32);
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.equal(hashClickIp("", "salt-a"), null);
});

test("buildSafeRedirectUrl blocks open redirects and appends UTMs cleanly", () => {
  const safe = buildSafeRedirectUrl({
    productUrl: "https://www.zomvy.com/producto/iphone-16?color=negro",
    allowedDomains: ["https://zomvy.com"],
    utmSource: "idealo",
    utmMedium: "cpc",
    utmCampaign: "idealo",
    utmContent: "SKU-16",
  });
  assert.equal(
    safe,
    "https://www.zomvy.com/producto/iphone-16?color=negro&utm_source=idealo&utm_medium=cpc&utm_campaign=idealo&utm_content=SKU-16"
  );

  // Open redirect attempt to foreign host
  const blocked = buildSafeRedirectUrl({
    productUrl: "https://evil.example.com/phishing",
    allowedDomains: ["zomvy.com"],
  });
  assert.equal(blocked, null);

  // Non-http protocol
  const jsProto = buildSafeRedirectUrl({
    productUrl: "javascript:alert(1)",
    allowedDomains: ["zomvy.com"],
  });
  assert.equal(jsProto, null);
});

test("aggregateClickAudit separates billable clicks, bots, duplicates and historical CPC snapshots", () => {
  const summary = aggregateClickAudit([
    { id: "1", product_id: "p1", sku: "SKU1", product_title: "iPhone 16", cpc_eur: 0.31, is_bot: false, is_duplicate: false, clicked_at: "2026-11-20T10:00:00Z" },
    { id: "2", product_id: "p1", sku: "SKU1", product_title: "iPhone 16", cpc_eur: 0.31, is_bot: false, is_duplicate: true, clicked_at: "2026-11-20T10:01:00Z" },
    { id: "3", product_id: "p1", sku: "SKU1", product_title: "iPhone 16", cpc_eur: 0.31, is_bot: true, is_duplicate: false, clicked_at: "2026-11-20T10:02:00Z" },
    { id: "4", product_id: "p2", sku: "SKU2", product_title: "Galaxy S25", cpc_eur: 0.35, is_bot: false, is_duplicate: false, clicked_at: "2026-11-21T11:00:00Z" },
  ]);

  assert.equal(summary.totalClicks, 4);
  assert.equal(summary.billableClicks, 2);
  assert.equal(summary.botClicks, 1);
  assert.equal(summary.duplicateClicks, 1);
  assert.equal(summary.estimatedCostEur, 0.66);
  assert.equal(summary.grossCostEur, 1.28);
  assert.equal(summary.topProducts.length, 2);
  assert.equal(summary.topProducts[0]?.sku, "SKU1");
  assert.equal(summary.topProducts[0]?.billableClicks, 1);
  assert.equal(summary.topProducts[0]?.estimatedCostEur, 0.31);
});
