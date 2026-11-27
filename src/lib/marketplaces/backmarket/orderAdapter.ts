// Endtropia Hub — BackMarket Orders Adapter & Pure Order Normalizer
// Implements MarketplaceOrderAdapter for Phase 6A unified order orchestration

import type {
  MarketplaceOrderAdapter,
  NormalizedMarketplaceOrder,
  NormalizedOrderAction,
  NormalizedOrderAddress,
  NormalizedOrderLine,
} from "../orders/types.ts";
import { BackMarketClient, type BackMarketRawAddress, type BackMarketRawOrder } from "./client.ts";

function mapAddress(addr: BackMarketRawAddress | null | undefined, fallbackPhone = "", appendMailFailSuffix = false): NormalizedOrderAddress | null {
  if (!addr) return null;
  const email = String(addr.email || "no-reply@backmarket.com").trim();
  return {
    first_name: String(addr.first_name || "").trim(),
    last_name: String(addr.last_name || "").trim(),
    company: String(addr.company || "").trim(),
    address_1: String(addr.street || "").trim(),
    address_2: String(addr.street2 || "").trim(),
    city: String(addr.city || "").trim(),
    state: String(addr.state || "").trim(),
    postcode: String(addr.postal_code || "").trim(),
    country: String(addr.country || "").trim(),
    phone: String(addr.phone || fallbackPhone || "").trim(),
    email: appendMailFailSuffix ? `${email}m` : email,
  };
}

/** Formats Date to BackMarket's `yyyy-MM-dd HH:mm:ss` UTC parameter. */
export function formatBackMarketDateParam(date: Date): string {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

/** Pure normalizer from BackMarket `/ws/orders` JSON payload to unified Hub order contract. */
export function normalizeBackMarketOrder(raw: BackMarketRawOrder): NormalizedMarketplaceOrder {
  const orderId = String(raw.order_id ?? "").trim();
  const linesRaw = Array.isArray(raw.orderlines) ? raw.orderlines : [];
  const hasPending = linesRaw.some((l) => l.state === 0 || l.state === 1);
  const readyLines = linesRaw.filter((l) => l.state === 2 || l.state === 3);

  let action: NormalizedOrderAction = "ignore";
  if (hasPending) action = "pending_acceptance";
  else if (readyLines.length > 0) action = "ready_for_woo";

  const activeSourceLines = hasPending
    ? linesRaw.filter((l) => l.state === 0 || l.state === 1 || l.state === 2 || l.state === 3)
    : readyLines;

  const lines: NormalizedOrderLine[] = activeSourceLines.map((l, idx) => {
    const qty = Math.max(1, Math.trunc(Number(l.quantity) || 1));
    const unitPrice = Number(l.price) || 0;
    return {
      externalLineId: String(l.id ?? `${orderId}-${idx}`),
      sku: String(l.listing || "").trim(),
      wooProductIdHint: null,
      title: String(l.product_title || l.product || l.listing || "Producto BackMarket").trim(),
      quantity: qty,
      unitPrice,
      lineTotal: Math.round(unitPrice * qty * 100) / 100,
      state: String(l.state ?? ""),
    };
  });

  const shipping = mapAddress(raw.shipping_address, "", false);
  const billing = mapAddress(raw.billing_address, shipping?.phone || "", true);
  const customerName = [shipping?.first_name, shipping?.last_name].filter(Boolean).join(" ").trim();
  const nif = String(raw.shipping_address?.customer_id_number || "").trim();

  return {
    channelKey: "backmarket",
    channelLabel: "BackMarket",
    externalOrderId: orderId,
    externalState: String(raw.state ?? (hasPending ? "PENDING" : "READY")),
    action,
    createdAt: raw.date_creation || null,
    currency: String(raw.currency || "EUR").toUpperCase(),
    totalPrice: Number(raw.price) || lines.reduce((s, l) => s + l.lineTotal, 0),
    customerName,
    customerNif: nif,
    billing,
    shipping,
    shippingCompany: String(raw.shipper_display || "").trim(),
    shippingTracking: String(raw.tracking_number || "").trim(),
    shippingTrackingUrl: String(raw.tracking_url || "").trim(),
    paymentMethod: "backmarket",
    paymentMethodTitle: `Back Market (${String(raw.payment_method || "CARD").trim()})`,
    sourceDomain: "backmarket.com",
    externalOrderMetaKey: "ID Pedido BackMarket",
    lines,
  };
}

export class BackMarketOrderAdapter implements MarketplaceOrderAdapter {
  readonly channelKey = "backmarket";
  readonly channelLabel = "BackMarket";
  private readonly client: BackMarketClient;

  constructor(options: { apiKey: string; userAgent?: string }) {
    this.client = new BackMarketClient({ apiKey: options.apiKey, userAgent: options.userAgent });
  }

  async fetchRecentOrders(lookbackHours = 48): Promise<NormalizedMarketplaceOrder[]> {
    const since = new Date(Date.now() - lookbackHours * 3600_000);
    const rawOrders = await this.client.getOrders(formatBackMarketDateParam(since));
    return rawOrders.map(normalizeBackMarketOrder);
  }

  async acceptOrder(order: NormalizedMarketplaceOrder): Promise<void> {
    const linesToAccept = order.lines.filter((l) => l.state === "0" || l.state === "1");
    const targets = linesToAccept.length > 0 ? linesToAccept : order.lines;
    for (const line of targets) {
      if (!line.sku) continue;
      await this.client.acceptOrderLine(order.externalOrderId, line.sku);
    }
  }
}
