import test from "node:test";
import assert from "node:assert/strict";
import { generateGatewayExecutiveReport } from "./gatewayExecutive.ts";
import type { GatewayMetricRow } from "./orderMetrics.ts";

test("generateGatewayExecutiveReport handles empty dataset gracefully", () => {
  const report = generateGatewayExecutiveReport([]);
  assert.equal(report.totalAttempts, 0);
  assert.equal(report.globalApprovalPct, 0);
  assert.ok(report.primary.includes("Sin datos"));
});

test("generateGatewayExecutiveReport detects critical uncollected capital and unconfigured fees", () => {
  const sampleGateways: GatewayMetricRow[] = [
    {
      key: "redsys",
      label: "Redsys",
      totalAttempts: 100,
      paidOrders: 90,
      pendingOrders: 2,
      failedOrders: 8,
      paidRevenue: 90000,
      trappedRevenue: 10000,
      pendingRevenue: 2000,
      failedRevenue: 8000,
      approvalRatePct: 90,
      pendingRatePct: 2,
      rejectionRatePct: 8,
      estimatedFeesEur: 630,
      feePercentage: 0.7,
      feeFixedEur: 0,
    },
    {
      key: "cetelem",
      label: "Cetelem",
      totalAttempts: 50,
      paidOrders: 5,
      pendingOrders: 5,
      failedOrders: 40,
      paidRevenue: 5000,
      trappedRevenue: 120000,
      pendingRevenue: 15000,
      failedRevenue: 105000,
      approvalRatePct: 10,
      pendingRatePct: 10,
      rejectionRatePct: 80,
      estimatedFeesEur: 0, // Unconfigured
      feePercentage: 0,
      feeFixedEur: 0,
    },
    {
      key: "sequra",
      label: "SeQura",
      totalAttempts: 30,
      paidOrders: 10,
      pendingOrders: 12, // 40% pending
      failedOrders: 8,
      paidRevenue: 10000,
      trappedRevenue: 20000,
      pendingRevenue: 12000,
      failedRevenue: 8000,
      approvalRatePct: 33.3,
      pendingRatePct: 40,
      rejectionRatePct: 26.7,
      estimatedFeesEur: 150,
      feePercentage: 1.5,
      feeFixedEur: 0,
    },
  ];

  const report = generateGatewayExecutiveReport(sampleGateways);

  // Total uncollected (150,000) > collected (105,000)
  assert.ok(report.primary.includes("Hay más dinero sin cobrar"));
  assert.ok(report.primary.includes("Cetelem"));

  // SeQura has 40% pending
  assert.ok(report.secondary);
  assert.ok(report.secondary.includes("SeQura"));
  assert.ok(report.secondary.includes("pagos pendientes"));

  // Cetelem has 0 € fees
  assert.ok(report.decision);
  assert.ok(report.decision.includes("Cetelem figura con 0 € de comisiones"));
});
