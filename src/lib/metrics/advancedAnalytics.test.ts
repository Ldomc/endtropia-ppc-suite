import test from "node:test";
import assert from "node:assert/strict";
import {
  computePeriodComparison,
  formatDayOfWeek,
  getHeatmapIntensity,
  normalizeCities,
  normalizeDevices,
} from "./advancedAnalytics.ts";

test("computePeriodComparison calculates percentage growth and pp diff correctly", () => {
  const current = {
    paidRevenue: 12000,
    paidOrders: 120,
    aov: 100,
    closeRatePct: 45.0,
  };
  const prev = {
    paidRevenue: 10000,
    paidOrders: 100,
    aov: 100,
    closeRatePct: 40.0,
  };

  const comp = computePeriodComparison(current, prev);
  assert.equal(comp.revenueGrowthPct, 20.0);
  assert.equal(comp.paidOrdersGrowthPct, 20.0);
  assert.equal(comp.aovGrowthPct, 0.0);
  assert.equal(comp.closeRateDiffPp, 5.0);
});

test("computePeriodComparison handles zero previous values gracefully", () => {
  const current = {
    paidRevenue: 5000,
    paidOrders: 50,
    aov: 100,
    closeRatePct: 50.0,
  };
  const prev = {
    paidRevenue: 0,
    paidOrders: 0,
    aov: 0,
    closeRatePct: 0.0,
  };

  const comp = computePeriodComparison(current, prev);
  assert.equal(comp.revenueGrowthPct, null);
  assert.equal(comp.paidOrdersGrowthPct, null);
  assert.equal(comp.aovGrowthPct, null);
  assert.equal(comp.closeRateDiffPp, 50.0);
});

test("formatDayOfWeek formats ISO 1..7 to Spanish day names", () => {
  assert.equal(formatDayOfWeek(1), "Lunes");
  assert.equal(formatDayOfWeek(7), "Domingo");
  assert.equal(formatDayOfWeek(0), "Día");
});

test("normalizeCities computes share percentage based on total revenue", () => {
  const cities = [
    { city: "madrid", totalOrders: 10, paidOrders: 8, paidRevenue: 2000, aov: 250 },
    { city: "barcelona", totalOrders: 5, paidOrders: 4, paidRevenue: 1000, aov: 250 },
  ];
  const normalized = normalizeCities(cities, 4000);
  assert.equal(normalized[0]?.city, "Madrid");
  assert.equal(normalized[0]?.sharePct, 50.0);
  assert.equal(normalized[1]?.city, "Barcelona");
  assert.equal(normalized[1]?.sharePct, 25.0);
});

test("normalizeDevices computes share percentage based on total revenue", () => {
  const devices = [
    { device: "mobile", totalOrders: 30, paidOrders: 20, paidRevenue: 6000, aov: 300 },
    { device: "desktop", totalOrders: 20, paidOrders: 10, paidRevenue: 4000, aov: 400 },
  ];
  const normalized = normalizeDevices(devices, 10000);
  assert.equal(normalized[0]?.sharePct, 60.0);
  assert.equal(normalized[1]?.sharePct, 40.0);
});

test("getHeatmapIntensity returns 0 to 100 ratio", () => {
  assert.equal(getHeatmapIntensity(0, 10), 0);
  assert.equal(getHeatmapIntensity(5, 10), 50);
  assert.equal(getHeatmapIntensity(10, 10), 100);
});
