import test from "node:test";
import assert from "node:assert/strict";
import {
  aggregateClickAudit,
  buildClickAuditCsv,
  buildSafeRedirectUrl,
  classifyRefererSource,
  detectDeviceType,
  hashClickIp,
  isLikelyBot,
  parseIdealoFeedFilename,
} from "./clickTracker.ts";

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

test("classifyRefererSource and detectDeviceType classify real Idealo traffic and devices accurately", () => {
  assert.equal(classifyRefererSource("https://www.idealo.es/precios/12345/iphone.html"), "idealo");
  assert.equal(classifyRefererSource("https://idealo.de/offer/1"), "idealo");
  assert.equal(classifyRefererSource("https://www.chollometro.com/ofertas/x"), "external");
  assert.equal(classifyRefererSource(""), "direct");

  assert.equal(detectDeviceType("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148", false), "mobile");
  assert.equal(detectDeviceType("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)", false), "tablet");
  assert.equal(detectDeviceType("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0", false), "desktop");
  assert.equal(detectDeviceType("Googlebot/2.1", true), "bot");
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

test("parseIdealoFeedFilename parses <slug>_<hash32>.xml and rejects weak/malformed paths", () => {
  const ok = parseIdealoFeedFilename("movilines_a1b2c3d4e5f60718293a4b5c6d7e8f90.xml");
  assert.deepEqual(ok, { storeSlug: "movilines", token: "a1b2c3d4e5f60718293a4b5c6d7e8f90" });
  assert.equal(parseIdealoFeedFilename("movilines.xml"), null);
  assert.equal(parseIdealoFeedFilename("movilines_short.xml"), null);
  assert.equal(parseIdealoFeedFilename("movilines_a1b2c3d4e5f60718293a4b5c6d7e8f90"), null);
  assert.equal(parseIdealoFeedFilename("../evil_a1b2c3d4e5f60718293a4b5c6d7e8f90.xml"), null);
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
  assert.equal(buildSafeRedirectUrl({ productUrl: "https://evil.example.com/phishing", allowedDomains: ["zomvy.com"] }), null);
  assert.equal(buildSafeRedirectUrl({ productUrl: "javascript:alert(1)", allowedDomains: ["zomvy.com"] }), null);
});

test("aggregateClickAudit separates billable, bots, duplicates, IP bursts, stock-0 leakage and CSV", () => {
  const summary = aggregateClickAudit([
    { id: "1", product_id: "p1", sku: "SKU1", product_title: "iPhone 16", cpc_eur: 0.31, is_bot: false, is_duplicate: false, stock_at_click: 4, referer_source: "idealo", device_type: "mobile", clicked_at: "2026-11-20T10:00:00Z" },
    { id: "2", product_id: "p1", sku: "SKU1", product_title: "iPhone 16", cpc_eur: 0.31, is_bot: false, is_duplicate: true, stock_at_click: 4, referer_source: "idealo", device_type: "mobile", clicked_at: "2026-11-20T10:01:00Z" },
    { id: "3", product_id: "p1", sku: "SKU1", product_title: "iPhone 16", cpc_eur: 0.31, is_bot: true, is_duplicate: false, stock_at_click: 4, referer_source: "direct", device_type: "bot", clicked_at: "2026-11-20T10:02:00Z" },
    { id: "4", product_id: "p2", sku: "SKU2", product_title: "Galaxy S25", cpc_eur: 0.35, is_bot: false, is_duplicate: false, stock_at_click: 0, referer_source: "idealo", device_type: "desktop", clicked_at: "2026-11-21T11:00:00Z" },
    { id: "5", product_id: "p2", sku: "SKU2", product_title: "Galaxy S25", cpc_eur: 0.35, is_bot: false, is_duplicate: false, is_suspicious_burst: true, stock_at_click: 0, referer_source: "external", device_type: "desktop", clicked_at: "2026-11-21T11:01:00Z" },
  ]);

  assert.equal(summary.totalClicks, 5);
  assert.equal(summary.billableClicks, 2);
  assert.equal(summary.botClicks, 1);
  assert.equal(summary.duplicateClicks, 1);
  assert.equal(summary.suspiciousBurstClicks, 1);
  assert.equal(summary.suspiciousBurstCostEur, 0.35);
  assert.equal(summary.outOfStockClicks, 1);
  assert.equal(summary.outOfStockCostEur, 0.35);
  assert.equal(summary.idealoRefererClicks, 3);
  assert.equal(summary.nonIdealoRefererClicks, 2);
  assert.equal(summary.mobileClicks, 2);
  assert.equal(summary.desktopClicks, 2);
  assert.equal(summary.estimatedCostEur, 0.66);

  const csv = buildClickAuditCsv(summary.topProducts);
  assert.match(csv, /Rafagas IP;Clics Stock 0;Coste Estimado EUR;Pedidos;Ventas EUR;ROAS;Sangrador/);
  assert.match(csv, /Galaxy S25;SKU2;2;1;0;0;1;1;0\.35;0;0\.00;0\.00;NO/);
});
