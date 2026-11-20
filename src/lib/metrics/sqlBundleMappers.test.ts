import assert from "node:assert/strict";
import test from "node:test";
import type { ChannelExpense } from "../../types/domain.ts";
import {
  computePnLFromAggregates,
  mapSqlGateways,
  mapSqlPlatforms,
} from "./sqlBundleMappers.ts";

test("mapSqlGateways merges raw gateway variants and applies commission dictionary", () => {
  const rows = mapSqlGateways([
    {
      paymentMethod: "bizumredsys",
      paymentMethodTitle: "Bizum",
      totalAttempts: 5,
      paidOrders: 3,
      failedOrders: 1,
      paidRevenue: 1000,
      trappedRevenue: 300,
    },
    {
      paymentMethod: "stripe",
      paymentMethodTitle: "Stripe",
      totalAttempts: 2,
      paidOrders: 2,
      failedOrders: 0,
      paidRevenue: 200,
      trappedRevenue: 0,
    },
  ]);

  const bizum = rows.find((g) => g.key === "bizum");
  const stripe = rows.find((g) => g.key === "stripe");

  assert.ok(bizum);
  assert.equal(bizum.approvalRatePct, 60);
  assert.equal(bizum.pendingOrders, 1);
  assert.equal(bizum.pendingRatePct, 20);
  assert.equal(bizum.rejectionRatePct, 20);
  assert.equal(bizum.estimatedFeesEur, 8);

  assert.ok(stripe);
  // 200 * 1.5% + 2 * 0.25 EUR = 3.50 EUR
  assert.equal(stripe.estimatedFeesEur, 3.5);
});

test("mapSqlGateways resolves googlepayredirecredsys as Google Pay instead of Redsys", () => {
  const rows = mapSqlGateways([
    {
      paymentMethod: "googlepayredirecredsys",
      paymentMethodTitle: "Google Pay",
      totalAttempts: 3,
      paidOrders: 2,
      failedOrders: 1,
      paidRevenue: 1200,
      trappedRevenue: 600,
    },
  ]);

  const gpay = rows.find((g) => g.key === "googlepay");
  assert.ok(gpay);
  assert.equal(gpay.label, "Google Pay");
  assert.equal(gpay.paidRevenue, 1200);
  assert.equal(gpay.trappedRevenue, 600);
});

test("mapSqlGateways applies custom commission override when provided", () => {
  const rows = mapSqlGateways(
    [
      {
        paymentMethod: "redsys",
        paymentMethodTitle: "Redsys",
        totalAttempts: 10,
        paidOrders: 10,
        failedOrders: 0,
        paidRevenue: 10000,
        trappedRevenue: 0,
      },
    ],
    {
      redsys: {
        label: "Redsys Negociado",
        percentRate: 0.0035,
        fixedFeeEur: 0.1,
      },
    }
  );

  const redsys = rows.find((g) => g.key === "redsys");
  assert.ok(redsys);
  assert.equal(redsys.label, "Redsys Negociado");
  // 10000 * 0.35% + 10 * 0.10 EUR = 35 + 1 = 36 EUR
  assert.equal(redsys.estimatedFeesEur, 36);
});

test("computePnLFromAggregates computes MER, CPA First/Last and ROAS from SQL aggregates", () => {
  const platforms = mapSqlPlatforms([
    {
      platform: "Idealo",
      firstTouchOrders: 4,
      firstTouchRevenue: 2000,
      lastTouchOrders: 2,
      lastTouchRevenue: 1000,
      assistedOrders: 2,
    },
  ]);

  const expenses: ChannelExpense[] = [
    {
      id: "e1",
      store_id: "s1",
      channel_slug: "idealo",
      channel_name: "Idealo",
      period_year: 2026,
      period_month: 11,
      cost_eur: 200,
      invoice_number: null,
      notes: null,
    },
  ];

  const pnl = computePnLFromAggregates(
    {
      totalOrders: 6,
      paidOrders: 4,
      failedOrders: 2,
      pendingOrders: 0,
      paidRevenue: 2000,
      failedRevenue: 500,
      aov: 500,
      closeRatePct: 66.7,
      avgDaysToPurchase: 1.5,
    },
    platforms,
    expenses
  );

  assert.equal(pnl.mer, 10);
  assert.equal(pnl.blendedCpa, 50);
  assert.equal(pnl.rows[0]?.cpaFirstTouch, 50);
  assert.equal(pnl.rows[0]?.cpaLastTouch, 100);
  assert.equal(pnl.rows[0]?.roasFirstTouch, 10);
});

test("mapSqlPlatforms maps sub-details with order ids and sorts by orders", () => {
  const result = mapSqlPlatforms([
    {
      platform: "Referral",
      firstTouchOrders: 10,
      firstTouchRevenue: 10000,
      lastTouchOrders: 25,
      lastTouchRevenue: 28000,
      assistedOrders: 2,
      lastDetails: [
        {
          detail: "chollometro.com",
          orders: 5,
          revenue: 4000,
          orderIds: [18001, 18002],
        },
        {
          detail: "cetelem.es",
          orders: 20,
          revenue: 24000,
          orderIds: [18101, 18102, 18103],
        },
      ],
    },
  ]);

  assert.equal(result.length, 1);
  const row = result[0];
  assert.ok(row);
  assert.equal(row.lastDetails?.length, 2);
  assert.equal(row.lastDetails?.[0]?.detail, "cetelem.es");
  assert.equal(row.lastDetails?.[0]?.orders, 20);
  assert.deepEqual(row.lastDetails?.[0]?.orderIds, [18101, 18102, 18103]);
});
