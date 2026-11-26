// Endtropia Hub — Pure Order Auto-Acceptance & WooCommerce Injection State Machine (Phase 6A)
// Sequential multi-order loop with atomic stock reservations, rollback, deduplication & manual-only rejection

import {
  buildWooCreateOrderPayload,
  formatInsufficientStockTelegramHtml,
} from "./wooPayloadBuilder.ts";
import type {
  ChannelOrdersRunResult,
  ExistingMarketplaceOrderState,
  MarketplaceOrderAdapter,
  NormalizedMarketplaceOrder,
  OrderEngineDeps,
  OrderProcessItemResult,
  StockShortageItem,
  WooOrderLinePayload,
} from "./types.ts";

export type {
  ExistingMarketplaceOrderState,
  OrderEngineDeps,
  PimProductMatch,
  ReserveStockResult,
  UpsertOrderStatePayload,
} from "./types.ts";

function summarizeLines(order: NormalizedMarketplaceOrder) {
  return order.lines.map((l) => ({
    sku: l.sku,
    title: l.title,
    quantity: l.quantity,
    unitPrice: l.unitPrice,
  }));
}

function primaryProductTitle(order: NormalizedMarketplaceOrder): string {
  const first = order.lines[0];
  if (!first) return "Pedido sin líneas";
  return order.lines.length > 1 ? `${first.title} (+${order.lines.length - 1})` : first.title;
}

function formatShortagesError(shortages: StockShortageItem[]): string {
  return shortages
    .map((s) => `${s.sku || "SIN-SKU"}: pedido ${s.requested}, disp. ${s.available} (${s.reason})`)
    .join(" | ")
    .slice(0, 400);
}

export interface ChannelRunOptions {
  autoAccept?: boolean;
  injectWoo?: boolean;
  wooInitialStatus?: "processing" | "on-hold";
  lookbackHours?: number;
}

/**
 * Processes all recent orders for one marketplace channel sequentially.
 * Sequential iteration guarantees that Order #1's atomic reservation is immediately visible to Order #2.
 */
export async function processChannelOrdersCore(
  adapter: MarketplaceOrderAdapter,
  deps: OrderEngineDeps,
  options: ChannelRunOptions = {}
): Promise<ChannelOrdersRunResult> {
  const result: ChannelOrdersRunResult = {
    channelKey: adapter.channelKey,
    channelLabel: adapter.channelLabel,
    fetched: 0,
    accepted: 0,
    wooSynced: 0,
    insufficientStock: 0,
    skipped: 0,
    failed: 0,
    items: [],
  };

  let orders: NormalizedMarketplaceOrder[];
  try {
    orders = await adapter.fetchRecentOrders(options.lookbackHours);
  } catch (err) {
    result.error = err instanceof Error ? err.message : "Error consultando pedidos del marketplace";
    return result;
  }

  result.fetched = orders.length;
  if (orders.length === 0) return result;

  const existingMap = await deps.getExistingOrders(orders.map((o) => o.externalOrderId));

  for (const order of orders) {
    const existing = existingMap.get(order.externalOrderId);
    const outcome = await processSingleOrder(order, existing, adapter, deps, options);
    result.items.push(outcome);

    if (outcome.outcome === "accepted") result.accepted += 1;
    else if (outcome.outcome === "woo_synced") result.wooSynced += 1;
    else if (outcome.outcome === "insufficient_stock") result.insufficientStock += 1;
    else if (outcome.outcome === "failed") result.failed += 1;
    else result.skipped += 1;
  }

  return result;
}

async function processSingleOrder(
  order: NormalizedMarketplaceOrder,
  existing: ExistingMarketplaceOrderState | undefined,
  adapter: MarketplaceOrderAdapter,
  deps: OrderEngineDeps,
  options: ChannelRunOptions
): Promise<OrderProcessItemResult> {
  const baseRow = {
    external_order_id: order.externalOrderId,
    external_state: order.externalState,
    total_price: order.totalPrice,
    currency: order.currency,
    customer_name: order.customerName,
    product_title: primaryProductTitle(order),
    lines_summary: summarizeLines(order),
    external_created_at: order.createdAt,
  };

  const itemResult = (
    outcome: OrderProcessItemResult["outcome"],
    extra: Partial<OrderProcessItemResult> = {}
  ): OrderProcessItemResult => ({
    externalOrderId: order.externalOrderId,
    channelKey: order.channelKey,
    outcome,
    ...extra,
  });

  if (existing && (existing.sync_status === "woo_synced" || existing.woo_order_id != null)) {
    return itemResult("skipped_already_synced", { wooOrderId: existing.woo_order_id ?? undefined });
  }
  if (existing?.sync_status === "manual_resolved") {
    return itemResult("skipped_manual_resolved");
  }
  if (order.action === "ignore") return itemResult("skipped_ignored");

  if (order.action === "pending_acceptance") {
    if (options.autoAccept === false) {
      await deps.upsertOrderState({
        ...baseRow,
        sync_status: existing?.sync_status ?? "pending_acceptance",
        accepted_at: existing?.accepted_at ?? null,
        alert_sent_at: existing?.alert_sent_at ?? null,
        last_error: "Auto-aceptación pausada para este canal",
      });
      return itemResult("skipped_disabled_rule");
    }

    const reserveItems: Array<{ product_id: string; quantity: number }> = [];
    const missingShortages: StockShortageItem[] = [];
    for (const line of order.lines) {
      const matched = deps.findProductForLine(line);
      if (!matched) {
        missingShortages.push({ sku: line.sku, title: line.title, requested: line.quantity, available: 0, reason: "sku_not_found_in_pim" });
      } else {
        reserveItems.push({ product_id: matched.id, quantity: line.quantity });
      }
    }

    if (missingShortages.length > 0 || reserveItems.length === 0) {
      const alertSentAt = await notifyShortageOnce(order, missingShortages, existing, deps);
      await deps.upsertOrderState({
        ...baseRow, sync_status: "insufficient_stock", accepted_at: existing?.accepted_at ?? null,
        alert_sent_at: alertSentAt, last_error: formatShortagesError(missingShortages) || "Sin líneas mapeables en PIM",
      });
      return itemResult("insufficient_stock");
    }

    const reservation = await deps.reserveStock(order.externalOrderId, reserveItems);
    if (!reservation.ok) {
      const shortages = reservation.shortages ?? [];
      const isStockShortage =
        reservation.error === "insufficient_stock" ||
        reservation.error === "safety_stock_buffer" ||
        shortages.length > 0;
      if (!isStockShortage) {
        const msg = reservation.error || "Error técnico al reservar stock";
        await deps.upsertOrderState({
          ...baseRow, sync_status: "failed", accepted_at: existing?.accepted_at ?? null,
          alert_sent_at: existing?.alert_sent_at ?? null, last_error: msg.slice(0, 400),
        });
        return itemResult("failed", { error: msg });
      }
      const alertSentAt = await notifyShortageOnce(order, shortages, existing, deps);
      await deps.upsertOrderState({
        ...baseRow, sync_status: "insufficient_stock", accepted_at: existing?.accepted_at ?? null,
        alert_sent_at: alertSentAt, last_error: formatShortagesError(shortages) || reservation.error || "Stock neto insuficiente",
      });
      return itemResult("insufficient_stock");
    }

    try {
      await adapter.acceptOrder(order);
      await deps.upsertOrderState({
        ...baseRow, sync_status: "accepted", accepted_at: new Date().toISOString(),
        alert_sent_at: existing?.alert_sent_at ?? null, last_error: null,
      });
      return itemResult("accepted");
    } catch (err) {
      await deps.releaseReservations(order.externalOrderId);
      const msg = err instanceof Error ? err.message : "Error aceptando pedido en marketplace";
      await deps.upsertOrderState({
        ...baseRow, sync_status: "failed", accepted_at: existing?.accepted_at ?? null,
        alert_sent_at: existing?.alert_sent_at ?? null, last_error: msg.slice(0, 400),
      });
      return itemResult("failed", { error: msg });
    }
  }

  // Branch B: ready_for_woo (SHIPPING / SHIPPED / Approved)
  if (options.injectWoo === false) return itemResult("skipped_disabled_rule");

  const resolvedLines: WooOrderLinePayload[] = order.lines.map((line) => {
    const matched = deps.findProductForLine(line);
    return {
      product_id: matched?.woo_product_id ?? line.wooProductIdHint ?? null,
      sku: line.sku, title: line.title, quantity: line.quantity,
      subtotal: line.lineTotal.toFixed(2), total: line.lineTotal.toFixed(2),
    };
  });

  const payload = buildWooCreateOrderPayload(order, resolvedLines, options.wooInitialStatus ?? "processing");
  if (!payload) return itemResult("skipped_incomplete_address");

  try {
    const injected = await deps.injectWooOrder(payload);
    const nowIso = new Date().toISOString();
    await deps.upsertOrderState({
      ...baseRow, sync_status: "woo_synced", woo_order_id: injected.wooOrderId,
      accepted_at: existing?.accepted_at ?? nowIso, woo_synced_at: nowIso,
      alert_sent_at: existing?.alert_sent_at ?? null, last_error: null,
    });
    await deps.commitReservations(order.externalOrderId, injected.updatedStocks);
    return itemResult("woo_synced", { wooOrderId: injected.wooOrderId });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error creando pedido en WooCommerce";
    await deps.upsertOrderState({
      ...baseRow, sync_status: "failed", accepted_at: existing?.accepted_at ?? null,
      alert_sent_at: existing?.alert_sent_at ?? null, last_error: msg.slice(0, 400),
    });
    return itemResult("failed", { error: msg });
  }
}

async function notifyShortageOnce(
  order: NormalizedMarketplaceOrder,
  shortages: StockShortageItem[],
  existing: ExistingMarketplaceOrderState | undefined,
  deps: OrderEngineDeps
): Promise<string | null> {
  if (existing?.alert_sent_at) return existing.alert_sent_at;
  const html = formatInsufficientStockTelegramHtml({
    storeName: deps.storeName,
    order,
    shortages,
  });
  const sent = await deps.sendTelegramAlert(html);
  return sent ? new Date().toISOString() : null;
}
