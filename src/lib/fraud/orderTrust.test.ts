import test from "node:test";
import assert from "node:assert/strict";
import { computeOrderTrust } from "./orderTrust.ts";
import type { FraudRadarSummary } from "./fraudRadar.ts";

test("computeOrderTrust returns 100 for paid order without incidents", () => {
  const trust = computeOrderTrust({ woo_order_id: 1001, status: "completed" }, null);
  assert.equal(trust.score, 100);
  assert.equal(trust.label, "Conforme");
  assert.equal(trust.riskLevel, "LOW");
  assert.equal(trust.variant, "success");
});

test("computeOrderTrust flags IDENTITY_MISMATCH with score 15", () => {
  const radar: Partial<FraudRadarSummary> = {
    recentAlerts: [
      {
        type: "IDENTITY_MISMATCH",
        title: "Multi-Identidad Teléfono",
        orderIds: [2001, 2002],
        amount: 500,
      },
    ],
    allIncidentOrderIds: [2001, 2002],
    allRescueOrderIds: [],
  };

  const trust = computeOrderTrust(
    { woo_order_id: 2001, status: "failed" },
    radar as FraudRadarSummary
  );
  assert.equal(trust.score, 15);
  assert.equal(trust.label, "Multi-ID");
  assert.equal(trust.riskLevel, "HIGH");
  assert.equal(trust.variant, "destructive");
});

test("computeOrderTrust flags BOT_ATTACK with score 35", () => {
  const radar: Partial<FraudRadarSummary> = {
    recentAlerts: [
      {
        type: "BOT_ATTACK",
        title: "Ráfaga Misma IP",
        orderIds: [3001, 3002],
        amount: 800,
      },
    ],
    allIncidentOrderIds: [3001, 3002],
    allRescueOrderIds: [],
  };

  const trust = computeOrderTrust(
    { woo_order_id: 3001, status: "failed" },
    radar as FraudRadarSummary
  );
  assert.equal(trust.score, 35);
  assert.equal(trust.label, "Ráfaga IP");
  assert.equal(trust.variant, "destructive");
});

test("computeOrderTrust flags commercial rescue with score 70", () => {
  const radar: Partial<FraudRadarSummary> = {
    recentAlerts: [],
    allIncidentOrderIds: [],
    allRescueOrderIds: [4001, 4002],
  };

  const trust = computeOrderTrust(
    { woo_order_id: 4001, status: "cancelled" },
    radar as FraudRadarSummary
  );
  assert.equal(trust.score, 70);
  assert.equal(trust.label, "Rescate");
  assert.equal(trust.variant, "warning");
});
