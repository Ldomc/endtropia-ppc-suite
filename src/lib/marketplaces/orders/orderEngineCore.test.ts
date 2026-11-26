import assert from "node:assert/strict";
import test from "node:test";
import {
  processChannelOrdersCore,
  type ExistingMarketplaceOrderState,
  type OrderEngineDeps,
  type PimProductMatch,
  type UpsertOrderStatePayload,
} from "./orderEngineCore.ts";
import { normalizeMiraklOrder } from "./orderNormalizer.ts";
import { getChannelOrderRule, parseOrderAutoAcceptSettings } from "./settings.ts";
import type { MarketplaceOrderAdapter, NormalizedMarketplaceOrder } from "./types.ts";

function makePendingOrder(id: string, sku: string, qty = 1): NormalizedMarketplaceOrder {
  return normalizeMiraklOrder(
    {
      order_id: id,
      order_state: "WAITING_ACCEPTANCE",
      total_price: 100 * qty,
      order_lines: [
        { order_line_id: `${id}-L1`, offer_sku: sku, product_title: `Prod ${sku}`, quantity: qty, price: 100 * qty, order_line_state: "WAITING_ACCEPTANCE" },
      ],
    },
    "pccomponentes",
    "PcComponentes"
  );
}

function makeShippingOrder(id: string, sku: string, withAddress = true): NormalizedMarketplaceOrder {
  return normalizeMiraklOrder(
    {
      order_id: id,
      order_state: "SHIPPING",
      total_price: 250,
      customer: withAddress
        ? {
            billing_address: { firstname: "A", lastname: "B", street_1: "Calle 1", city: "Madrid", zip_code: "28001", country: "ES" },
            shipping_address: { firstname: "A", lastname: "B", street_1: "Calle 1", city: "Madrid", zip_code: "28001", country: "ES" },
          }
        : {},
      order_lines: [
        { order_line_id: `${id}-L1`, offer_sku: sku, product_title: `Prod ${sku}`, quantity: 1, price: 250, order_line_state: "SHIPPING" },
      ],
    },
    "pccomponentes",
    "PcComponentes"
  );
}

test("multi-order loop accepts multiple pending orders and prevents intra-batch overselling", async () => {
  const stockByProduct = new Map<string, number>([
    ["prod-a", 2],
    ["prod-b", 1],
  ]);
  const reservedByOrder = new Map<string, Array<{ product_id: string; quantity: number }>>();
  const pimMap = new Map<string, PimProductMatch>([
    ["SKU-A", { id: "prod-a", woo_product_id: 101, sku: "SKU-A", title: "iPhone A", product_type: "simple" }],
    ["SKU-B", { id: "prod-b", woo_product_id: 102, sku: "SKU-B", title: "iPhone B", product_type: "simple" }],
  ]);

  const acceptedIds: string[] = [];
  const telegramAlerts: string[] = [];
  const savedRows = new Map<string, UpsertOrderStatePayload>();

  const orders = [
    makePendingOrder("ORD-1", "SKU-A", 1),
    makePendingOrder("ORD-2", "SKU-A", 1),
    makePendingOrder("ORD-3", "SKU-A", 1), // 3rd order exceeds stock 2 -> must NOT be accepted or rejected
    makePendingOrder("ORD-4", "SKU-B", 1), // different SKU with stock 1 -> MUST be accepted
  ];

  const adapter: MarketplaceOrderAdapter = {
    channelKey: "pccomponentes",
    channelLabel: "PcComponentes",
    fetchRecentOrders: async () => orders,
    acceptOrder: async (o) => {
      acceptedIds.push(o.externalOrderId);
    },
  };

  const deps: OrderEngineDeps = {
    storeName: "Movilines",
    findProductForLine: (l) => pimMap.get(l.sku) ?? null,
    getExistingOrders: async () => new Map(),
    upsertOrderState: async (row) => {
      savedRows.set(row.external_order_id, row);
    },
    reserveStock: async (ref, items) => {
      for (const it of items) {
        const cur = stockByProduct.get(it.product_id) ?? 0;
        if (cur < it.quantity) {
          return {
            ok: false,
            shortages: [{ product_id: it.product_id, sku: "SKU-A", title: "iPhone A", requested: it.quantity, available: cur, reason: "insufficient_stock" }],
          };
        }
      }
      for (const it of items) {
        stockByProduct.set(it.product_id, (stockByProduct.get(it.product_id) ?? 0) - it.quantity);
      }
      reservedByOrder.set(ref, items);
      return { ok: true };
    },
    releaseReservations: async () => {},
    commitReservations: async () => {},
    injectWooOrder: async () => ({ wooOrderId: 999, duplicate: false }),
    sendTelegramAlert: async (html) => {
      telegramAlerts.push(html);
      return true;
    },
  };

  const summary = await processChannelOrdersCore(adapter, deps);

  assert.equal(summary.accepted, 3);
  assert.equal(summary.insufficientStock, 1);
  assert.deepEqual(acceptedIds, ["ORD-1", "ORD-2", "ORD-4"]);
  assert.equal(savedRows.get("ORD-3")?.sync_status, "insufficient_stock");
  assert.equal(telegramAlerts.length, 1);
  assert.equal(reservedByOrder.size, 3);
});

test("releases atomic reservation automatically if marketplace accept API fails", async () => {
  let releasedRef: string | null = null;
  const savedRows = new Map<string, UpsertOrderStatePayload>();

  const adapter: MarketplaceOrderAdapter = {
    channelKey: "pccomponentes",
    channelLabel: "PcComponentes",
    fetchRecentOrders: async () => [makePendingOrder("ORD-ERR", "SKU-A", 1)],
    acceptOrder: async () => {
      throw new Error("Mirakl OR21 HTTP 500");
    },
  };

  const summary = await processChannelOrdersCore(adapter, {
    storeName: "Movilines",
    findProductForLine: () => ({ id: "p1", woo_product_id: 10, sku: "SKU-A", title: "A", product_type: "simple" }),
    getExistingOrders: async () => new Map(),
    upsertOrderState: async (row) => {
      savedRows.set(row.external_order_id, row);
    },
    reserveStock: async () => ({ ok: true }),
    releaseReservations: async (ref) => {
      releasedRef = ref;
    },
    commitReservations: async () => {},
    injectWooOrder: async () => ({ wooOrderId: 1, duplicate: false }),
    sendTelegramAlert: async () => false,
  });

  assert.equal(summary.failed, 1);
  assert.equal(releasedRef, "ORD-ERR");
  assert.equal(savedRows.get("ORD-ERR")?.sync_status, "failed");
});

test("injects ready_for_woo orders once, commits reservations, and skips duplicates", async () => {
  const injectedOrders: string[] = [];
  const committedRefs: string[] = [];

  const existing = new Map<string, ExistingMarketplaceOrderState>([
    [
      "ORD-ALREADY",
      { external_order_id: "ORD-ALREADY", sync_status: "woo_synced", woo_order_id: 777, accepted_at: "2026-11-26T09:00:00Z", alert_sent_at: null },
    ],
  ]);

  const adapter: MarketplaceOrderAdapter = {
    channelKey: "pccomponentes",
    channelLabel: "PcComponentes",
    fetchRecentOrders: async () => [
      makeShippingOrder("ORD-ALREADY", "SKU-A", true),
      makeShippingOrder("ORD-NEW", "SKU-A", true),
      makeShippingOrder("ORD-NOADDR", "SKU-A", false),
    ],
    acceptOrder: async () => {},
  };

  const summary = await processChannelOrdersCore(adapter, {
    storeName: "Movilines",
    findProductForLine: () => ({ id: "p1", woo_product_id: 55, sku: "SKU-A", title: "Prod", product_type: "simple" }),
    getExistingOrders: async () => existing,
    upsertOrderState: async () => {},
    reserveStock: async () => ({ ok: true }),
    releaseReservations: async () => {},
    commitReservations: async (ref) => {
      committedRefs.push(ref);
    },
    injectWooOrder: async (payload) => {
      injectedOrders.push(payload.external_order_id);
      return { wooOrderId: 888, duplicate: false };
    },
    sendTelegramAlert: async () => false,
  });

  assert.equal(summary.wooSynced, 1);
  assert.equal(summary.skipped, 2);
  assert.deepEqual(injectedOrders, ["ORD-NEW"]);
  assert.deepEqual(committedRefs, ["ORD-NEW"]);
});

test("respects per-channel autoAccept=false, injectWoo=false and wooInitialStatus=on-hold", async () => {
  const settings = parseOrderAutoAcceptSettings({
    reservation_ttl_minutes: 240,
    safety_stock_buffer: 1,
    woo_initial_status: "on-hold",
    channels: { pccomponentes: { auto_accept: false, inject_woo: true } },
  });
  assert.equal(getChannelOrderRule(settings, "pccomponentes").auto_accept, false);
  assert.equal(getChannelOrderRule(settings, "pccomponentes").inject_woo, true);
  // Strict opt-in default for unconfigured channels
  assert.equal(getChannelOrderRule(settings, "mediamarkt").auto_accept, false);
  assert.equal(getChannelOrderRule(settings, "mediamarkt").inject_woo, false);

  let acceptCalls = 0;
  let injectedStatus: string | null = null;
  const adapter: MarketplaceOrderAdapter = {
    channelKey: "pccomponentes",
    channelLabel: "PcComponentes",
    fetchRecentOrders: async () => [
      makePendingOrder("ORD-PAUSED", "SKU-A", 1),
      makeShippingOrder("ORD-HOLD", "SKU-A", true),
    ],
    acceptOrder: async () => {
      acceptCalls += 1;
    },
  };

  const summary = await processChannelOrdersCore(
    adapter,
    {
      storeName: "Movilines",
      findProductForLine: () => ({ id: "p1", woo_product_id: 55, sku: "SKU-A", title: "Prod", product_type: "simple" }),
      getExistingOrders: async () => new Map(),
      upsertOrderState: async () => {},
      reserveStock: async () => ({ ok: true }),
      releaseReservations: async () => {},
      commitReservations: async () => {},
      injectWooOrder: async (payload) => {
        injectedStatus = payload.status;
        return { wooOrderId: 901, duplicate: false };
      },
      sendTelegramAlert: async () => false,
    },
    { autoAccept: false, injectWoo: true, wooInitialStatus: "on-hold" }
  );

  assert.equal(acceptCalls, 0);
  assert.equal(summary.skipped, 1);
  assert.equal(summary.wooSynced, 1);
  assert.equal(injectedStatus, "on-hold");
});

test("skips manual_resolved permanently, marks RPC errors as failed without Telegram spam, and forwards updatedStocks", async () => {
  let acceptCalls = 0;
  let telegramCalls = 0;
  let committedPayload: { ref: string; stocks?: Array<{ woo_product_id: number; stock_quantity: number }> } | null = null;
  const savedRows = new Map<string, UpsertOrderStatePayload>();
  const existing = new Map<string, ExistingMarketplaceOrderState>([
    ["ORD-MANUAL", { external_order_id: "ORD-MANUAL", sync_status: "manual_resolved", woo_order_id: null, accepted_at: null, alert_sent_at: null }],
  ]);
  const adapter: MarketplaceOrderAdapter = {
    channelKey: "pccomponentes", channelLabel: "PcComponentes",
    fetchRecentOrders: async () => [makePendingOrder("ORD-MANUAL", "SKU-A", 1), makePendingOrder("ORD-RPC-ERR", "SKU-A", 1), makeShippingOrder("ORD-COMMIT", "SKU-A", true)],
    acceptOrder: async () => { acceptCalls += 1; },
  };
  const summary = await processChannelOrdersCore(adapter, {
    storeName: "Movilines",
    findProductForLine: () => ({ id: "p1", woo_product_id: 55, sku: "SKU-A", title: "Prod", product_type: "simple" }),
    getExistingOrders: async () => existing,
    upsertOrderState: async (row) => { savedRows.set(row.external_order_id, row); },
    reserveStock: async () => ({ ok: false, error: "RPC reserve_stock falló: connection reset" }),
    releaseReservations: async () => {},
    commitReservations: async (ref, updatedStocks) => { committedPayload = { ref, stocks: updatedStocks }; },
    injectWooOrder: async () => ({ wooOrderId: 910, duplicate: false, updatedStocks: [{ woo_product_id: 55, stock_quantity: 2 }] }),
    sendTelegramAlert: async () => { telegramCalls += 1; return true; },
  });
  assert.equal(acceptCalls, 0);
  assert.equal(telegramCalls, 0);
  assert.equal(summary.skipped, 1);
  assert.equal(summary.failed, 1);
  assert.equal(summary.wooSynced, 1);
  assert.equal(summary.items[0]?.outcome, "skipped_manual_resolved");
  assert.equal(savedRows.has("ORD-MANUAL"), false);
  assert.equal(savedRows.get("ORD-RPC-ERR")?.sync_status, "failed");
  assert.deepEqual(committedPayload, { ref: "ORD-COMMIT", stocks: [{ woo_product_id: 55, stock_quantity: 2 }] });
});
