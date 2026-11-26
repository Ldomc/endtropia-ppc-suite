// Endtropia Hub — Pure WooCommerce Order Payload Builder & Telegram Alert Formatter (Phase 6A)
// Extracted from orderNormalizer.ts to keep every module cohesive and <= 300 lines

import type {
  NormalizedMarketplaceOrder,
  StockShortageItem,
  WooCreateOrderPayload,
  WooOrderLinePayload,
} from "./types.ts";

export function buildWooCreateOrderPayload(
  order: NormalizedMarketplaceOrder,
  resolvedLines: WooOrderLinePayload[],
  wooStatus: "processing" | "on-hold" = "processing"
): WooCreateOrderPayload | null {
  if (!order.billing || !order.shipping || resolvedLines.length === 0) return null;

  const { email: _discardShippingEmail, ...shippingNoEmail } = order.shipping;
  void _discardShippingEmail;

  const metaData: Array<{ key: string; value: string }> = [
    { key: "billing_nif", value: order.customerNif },
    { key: "_billing_nif", value: order.customerNif },
    { key: "_shipping_nif", value: order.customerNif },
    { key: "_wc_billing/apg/nif", value: order.customerNif },
    { key: "_source_market", value: order.channelKey },
    { key: "_et_marketplace_order_id", value: order.externalOrderId },
    { key: order.externalOrderMetaKey, value: order.externalOrderId },
    { key: "Origen Pedido", value: order.channelLabel },
    { key: "_et_first_platform", value: order.channelLabel },
    { key: "_et_last_platform", value: order.channelLabel },
    { key: "_wc_order_attribution_source_type", value: "source" },
    { key: "_wc_order_attribution_utm_source", value: order.channelKey },
    { key: "_wc_order_attribution_utm_medium", value: "api" },
    { key: "_wc_order_attribution_session_entry", value: order.sourceDomain },
  ];

  if (order.shippingCompany) metaData.push({ key: "Transportista", value: order.shippingCompany });
  if (order.shippingTracking) metaData.push({ key: "Tracking", value: order.shippingTracking });
  if (order.shippingTrackingUrl) metaData.push({ key: "URL Tracking", value: order.shippingTrackingUrl });

  return {
    external_order_id: order.externalOrderId,
    channel_key: order.channelKey,
    channel_label: order.channelLabel,
    status: wooStatus,
    payment_method: order.paymentMethod,
    payment_method_title: order.paymentMethodTitle,
    set_paid: true,
    customer_nif: order.customerNif,
    billing: order.billing,
    shipping: shippingNoEmail,
    line_items: resolvedLines,
    meta_data: metaData,
  };
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function formatInsufficientStockTelegramHtml(params: {
  storeName: string;
  order: NormalizedMarketplaceOrder;
  shortages: StockShortageItem[];
}): string {
  const linesText = params.shortages
    .slice(0, 5)
    .map(
      (s) =>
        `• <code>${escapeHtml(s.sku || "SIN-SKU")}</code> — ${escapeHtml(s.title.slice(0, 70))} (pedido: ${s.requested}, disp.: ${s.available})`
    )
    .join("\n");

  return [
    `⚠️ <b>PEDIDO SIN STOCK — ${escapeHtml(params.storeName)}</b>`,
    `• Canal: <b>${escapeHtml(params.order.channelLabel)}</b>`,
    `• Pedido: <code>${escapeHtml(params.order.externalOrderId)}</code> (${params.order.totalPrice.toFixed(2)} ${escapeHtml(params.order.currency)})`,
    `• Acción: <i>En espera de revisión manual (no rechazado automáticamente)</i>`,
    linesText,
  ]
    .filter(Boolean)
    .join("\n");
}
