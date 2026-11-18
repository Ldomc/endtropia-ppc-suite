import assert from "node:assert/strict";
import test from "node:test";
import type { ChannelExpense, OrderRecord } from "../../types/domain.ts";
import {
  DEFAULT_MARKETPLACE_CHANNELS,
} from "./commissions.ts";
import {
  computeGatewayMetrics,
  computeMultichannelPnL,
  computeOrdersKpis,
  computePlatformAttribution,
} from "./orderMetrics.ts";
import { filterOrdersByPeriod } from "./periods.ts";

function makeOrder(overrides: Partial<OrderRecord> = {}): OrderRecord {
  return {
    id: 1,
    store_id: "store-1",
    woo_order_id: 1001,
    revenue: 500,
    currency: "EUR",
    status: "completed",
    first_platform: "Idealo",
    first_detail: null,
    last_platform: "Idealo",
    last_detail: null,
    device_type: "mobile",
    utm_source: "idealo",
    utm_campaign: null,
    days_to_purchase: 0,
    payment_method: "redsys",
    payment_method_title: "Tarjeta Redsys",
    customer_name: "Ana Perez",
    customer_email: "ana@example.com",
    customer_phone: "600111222",
    customer_city: "Madrid",
    lead_status: "pending",
    ordered_at: "2026-11-15T10:00:00.000Z",
    ...overrides,
  };
}

test("computeOrdersKpis counts only processing and completed as paid", () => {
  const orders: OrderRecord[] = [
    makeOrder({ id: 1, woo_order_id: 1, status: "completed", revenue: 600, days_to_purchase: 2 }),
    makeOrder({ id: 2, woo_order_id: 2, status: "processing", revenue: 400, days_to_purchase: 0 }),
    makeOrder({ id: 3, woo_order_id: 3, status: "failed", revenue: 900 }),
    makeOrder({ id: 4, woo_order_id: 4, status: "on-hold", revenue: 300 }),
  ];

  const kpi = computeOrdersKpis(orders);
  assert.equal(kpi.totalOrders, 4);
  assert.equal(kpi.paidOrders, 2);
  assert.equal(kpi.failedOrders, 1);
  assert.equal(kpi.pendingOrders, 1);
  assert.equal(kpi.paidRevenue, 1000);
  assert.equal(kpi.failedRevenue, 900);
  assert.equal(kpi.aov, 500);
  assert.equal(kpi.closeRatePct, 50);
  assert.equal(kpi.avgDaysToPurchase, 1);
});

test("computePlatformAttribution separates first-touch, last-touch and assisted rate", () => {
  const orders: OrderRecord[] = [
    makeOrder({ id: 1, first_platform: "Idealo", last_platform: "Directo", revenue: 700, days_to_purchase: 2 }),
    makeOrder({ id: 2, first_platform: "Idealo", last_platform: "Idealo", revenue: 300, days_to_purchase: 0 }),
    makeOrder({ id: 3, first_platform: "Idealo", last_platform: "Idealo", status: "failed", revenue: 999 }),
  ];

  const rows = computePlatformAttribution(orders);
  const idealo = rows.find((r) => r.slug === "idealo");
  const directo = rows.find((r) => r.slug === "directo");

  assert.ok(idealo);
  assert.equal(idealo.firstTouchOrders, 2);
  assert.equal(idealo.lastTouchOrders, 1);
  assert.equal(idealo.firstTouchRevenue, 1000);
  assert.equal(idealo.assistedOrders, 1);
  assert.equal(idealo.assistedRatePct, 50);

  assert.ok(directo);
  assert.equal(directo.firstTouchOrders, 0);
  assert.equal(directo.lastTouchOrders, 1);
  assert.equal(directo.lastTouchRevenue, 700);
});

test("computeGatewayMetrics computes approval, rejection, trapped capital and fees", () => {
  const orders: OrderRecord[] = [
    makeOrder({ id: 1, payment_method: "bizumredsys", payment_method_title: "Bizum", status: "processing", revenue: 1000 }),
    makeOrder({ id: 2, payment_method: "bizumredsys", payment_method_title: "Bizum", status: "failed", revenue: 500 }),
  ];

  const gateways = computeGatewayMetrics(orders);
  assert.equal(gateways.length, 1);
  assert.equal(gateways[0]?.key, "bizum");
  assert.equal(gateways[0]?.approvalRatePct, 50);
  assert.equal(gateways[0]?.rejectionRatePct, 50);
  assert.equal(gateways[0]?.trappedRevenue, 500);
  assert.equal(gateways[0]?.estimatedFeesEur, 8);
});

test("computeMultichannelPnL calculates CPA first/last touch, ROAS and MER", () => {
  const orders: OrderRecord[] = [
    makeOrder({ id: 1, first_platform: "Idealo", last_platform: "Directo", revenue: 800 }),
    makeOrder({ id: 2, first_platform: "Idealo", last_platform: "Idealo", revenue: 200 }),
  ];
  const expenses: ChannelExpense[] = [
    {
      id: "exp-1",
      store_id: "store-1",
      channel_slug: "idealo",
      channel_name: "Idealo",
      period_year: 2026,
      period_month: 11,
      cost_eur: 100,
      invoice_number: "INV-1",
      notes: null,
    },
  ];

  const pnl = computeMultichannelPnL(orders, expenses);
  assert.equal(pnl.totalPaidRevenue, 1000);
  assert.equal(pnl.totalSpendEur, 100);
  assert.equal(pnl.mer, 10);
  assert.equal(pnl.blendedCpa, 50);

  const idealo = pnl.rows.find((r) => r.slug === "idealo");
  assert.ok(idealo);
  assert.equal(idealo.cpaFirstTouch, 50);
  assert.equal(idealo.cpaLastTouch, 100);
  assert.equal(idealo.roasFirstTouch, 10);
});

test("filterOrdersByPeriod filters 7d window accurately", () => {
  const now = new Date("2026-11-18T12:00:00.000Z");
  const orders = [
    makeOrder({ id: 1, ordered_at: "2026-11-17T12:00:00.000Z" }),
    makeOrder({ id: 2, ordered_at: "2026-11-01T12:00:00.000Z" }),
  ];
  const filtered = filterOrdersByPeriod(orders, "7d", now);
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0]?.id, 1);
});

test("DEFAULT_MARKETPLACE_CHANNELS models Idealo CPC and KuantoKusta commission-in-price", () => {
  assert.equal(DEFAULT_MARKETPLACE_CHANNELS.idealo?.billingModel, "cpc");
  assert.equal(DEFAULT_MARKETPLACE_CHANNELS.idealo?.cpcEur, 0.31);
  assert.equal(DEFAULT_MARKETPLACE_CHANNELS.kuantokusta?.billingModel, "commission_in_price");
  assert.equal(DEFAULT_MARKETPLACE_CHANNELS.kuantokusta?.minFeeEur, 0.7);
  assert.equal(DEFAULT_MARKETPLACE_CHANNELS.kuantokusta?.categoryRatesMkp?.smartphones, 0.07);
  assert.equal(DEFAULT_MARKETPLACE_CHANNELS.kuantokusta?.categoryRatesDuo?.smartphones, 0.045);
  assert.equal(DEFAULT_MARKETPLACE_CHANNELS.pccomponentes?.billingModel, "commission_in_price");
});
