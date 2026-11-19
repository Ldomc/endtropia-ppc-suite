import test from "node:test";
import assert from "node:assert/strict";
import { computeTimingAnalytics } from "./timingInsights.ts";
import { generateTimingExecutiveReport } from "./timingExecutive.ts";
import type { DailyMetricRow, HeatmapCell } from "../../types/domain.ts";

test("computeTimingAnalytics aggregates matrix, bands, and top hours", () => {
  const heatmap: HeatmapCell[] = [
    { dayOfWeek: 1, hourOfDay: 14, totalOrders: 5, paidOrders: 4, paidRevenue: 400 },
    { dayOfWeek: 3, hourOfDay: 20, totalOrders: 7, paidOrders: 6, paidRevenue: 600 },
    { dayOfWeek: 5, hourOfDay: 2, totalOrders: 1, paidOrders: 1, paidRevenue: 50 },
  ];

  const daily: DailyMetricRow[] = [
    { date: "2026-11-02", dayOfWeek: 1, dayOfMonth: 2, totalOrders: 5, paidOrders: 4, paidRevenue: 400 },
    { date: "2026-11-04", dayOfWeek: 3, dayOfMonth: 4, totalOrders: 7, paidOrders: 6, paidRevenue: 600 },
    { date: "2026-11-06", dayOfWeek: 5, dayOfMonth: 6, totalOrders: 1, paidOrders: 1, paidRevenue: 50 },
  ];

  const summary = computeTimingAnalytics(heatmap, daily);

  assert.equal(summary.totalOrders, 11);
  assert.equal(summary.totalRevenue, 1050);
  assert.equal(summary.peakCellOrders, 6);
  assert.ok(summary.peakLabels.some((l) => l.includes("Mié 20:00h")));

  // Top hours must include 20h and 14h
  assert.ok(summary.topHours.includes(20));
  assert.ok(summary.topHours.includes(14));

  // Bands
  const madrugada = summary.bands.find((b) => b.name === "Madrugada");
  assert.ok(madrugada);
  assert.equal(madrugada.orders, 1);

  const mediodia = summary.bands.find((b) => b.name === "Mediodía");
  assert.ok(mediodia);
  assert.equal(mediodia.orders, 4);

  const noche = summary.bands.find((b) => b.name === "Noche");
  assert.ok(noche);
  assert.equal(noche.orders, 6);

  // Executive report
  const resReport = generateTimingExecutiveReport(summary, "res");
  assert.ok(resReport.primary.length > 0);
  assert.ok(resReport.decision?.length ?? 0 > 0);
});

test("computeTimingAnalytics handles empty datasets gracefully", () => {
  const summary = computeTimingAnalytics([], []);
  assert.equal(summary.totalOrders, 0);
  assert.equal(summary.totalRevenue, 0);
  assert.equal(summary.peakCellOrders, 0);
  assert.equal(summary.topHours.length, 4);

  const report = generateTimingExecutiveReport(summary, "res");
  assert.ok(report.primary.includes("Sin pedidos"));
});
