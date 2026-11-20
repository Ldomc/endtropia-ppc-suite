import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyAttributionRole,
  enrichAttributionRows,
  generateAttributionExecutive,
  isFinancingSuspect,
} from "./attributionExecutive.ts";
import type { PlatformAttributionRow } from "./orderMetrics.ts";

test("classifyAttributionRole flags low_data when orders < 10", () => {
  const result = classifyAttributionRole(2000, 1500, 3, 2);
  assert.equal(result.role, "low_data");
  assert.equal(result.label, "Pocos datos");
});

test("classifyAttributionRole distinguishes originator, closer, and neutral", () => {
  // Delta > 5% negative -> originator
  const orig = classifyAttributionRole(148000, 110000, 143, 107);
  assert.equal(orig.role, "originator");
  assert.equal(orig.label, "Origina");

  // Delta > 5% positive -> closer
  const closer = classifyAttributionRole(45000, 52000, 45, 55);
  assert.equal(closer.role, "closer");
  assert.equal(closer.label, "Cierra");

  // Delta < 5% -> neutral
  const neutral = classifyAttributionRole(50000, 51000, 50, 50);
  assert.equal(neutral.role, "neutral");
  assert.equal(neutral.label, "Neutral");
});

test("isFinancingSuspect detects referral and bank gateways", () => {
  assert.equal(isFinancingSuspect("Referral"), true);
  assert.equal(isFinancingSuspect("Referral · cetelem.es"), true);
  assert.equal(isFinancingSuspect("sequra"), true);
  assert.equal(isFinancingSuspect("Idealo"), false);
  assert.equal(isFinancingSuspect("Google Orgánico"), false);
});

test("generateAttributionExecutive reports top originator, closer and financing alert", () => {
  const rawRows: PlatformAttributionRow[] = [
    {
      platform: "Idealo",
      slug: "idealo",
      firstTouchOrders: 143,
      firstTouchRevenue: 148671,
      lastTouchOrders: 107,
      lastTouchRevenue: 110519,
      assistedOrders: 43,
      assistedRatePct: 30.1,
    },
    {
      platform: "Google Orgánico",
      slug: "google-organico",
      firstTouchOrders: 45,
      firstTouchRevenue: 45152,
      lastTouchOrders: 55,
      lastTouchRevenue: 52797,
      assistedOrders: 8,
      assistedRatePct: 17.8,
    },
    {
      platform: "Referral",
      slug: "referral",
      firstTouchOrders: 18,
      firstTouchRevenue: 20644,
      lastTouchOrders: 46,
      lastTouchRevenue: 50932,
      assistedOrders: 1,
      assistedRatePct: 5.6,
    },
    {
      platform: "Directo",
      slug: "directo",
      firstTouchOrders: 49,
      firstTouchRevenue: 50700,
      lastTouchOrders: 49,
      lastTouchRevenue: 50700,
      assistedOrders: 0,
      assistedRatePct: 0,
    },
    {
      platform: "ChatGPT",
      slug: "chatgpt",
      firstTouchOrders: 3,
      firstTouchRevenue: 2947,
      lastTouchOrders: 2,
      lastTouchRevenue: 1804,
      assistedOrders: 1,
      assistedRatePct: 33.3,
    },
  ];

  const enriched = enrichAttributionRows(rawRows);
  assert.equal(enriched[0]?.role, "originator");
  assert.equal(enriched[1]?.role, "closer");
  assert.equal(enriched[2]?.isFinancingSuspect, true);
  assert.equal(enriched[3]?.role, "neutral");
  assert.equal(enriched[4]?.role, "low_data");

  const report = generateAttributionExecutive(enriched);
  assert.ok(report.topOriginator);
  assert.equal(report.topOriginator.platform, "Idealo");
  assert.ok(report.topOriginator.deltaLostEur > 30000);

  assert.ok(report.topCloser);
  assert.equal(report.topCloser.platform, "Google Orgánico");

  assert.ok(report.financingAlert);
  assert.equal(report.financingAlert.platform, "Referral");
  assert.ok(report.financingAlert.excessEur > 30000);

  assert.ok(report.insights.length >= 3);
  assert.ok(report.headline.includes("Idealo"));
});

test("generateAttributionExecutive handles empty rows gracefully", () => {
  const report = generateAttributionExecutive([]);
  assert.equal(report.totalFirstRevenue, 0);
  assert.equal(report.topOriginator, null);
  assert.ok(report.headline.includes("Sin datos"));
});
