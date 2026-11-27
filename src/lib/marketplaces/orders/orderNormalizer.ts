// Endtropia Hub — Pure Marketplace Order Normalizers & WooCommerce Payload Builder
// Zero I/O; tested natively via node --test (Mirakl PcC/MediaMarkt + KuantoKusta KMS)

import type { MiraklOrder, MiraklOrderAddress, MiraklOrderLine } from "../mirakl/client.ts";
import type {
  KuantoKustaRawAddress,
  KuantoKustaRawOrder,
} from "./miraklTypes.ts";
import type {
  NormalizedMarketplaceOrder,
  NormalizedOrderAddress,
  NormalizedOrderLine,
} from "./types.ts";

export type { KuantoKustaRawAddress, KuantoKustaRawOrder, KuantoKustaRawProduct } from "./miraklTypes.ts";
export {
  buildWooCreateOrderPayload,
  formatInsufficientStockTelegramHtml,
} from "./wooPayloadBuilder.ts";

const MIRAKL_READY_ORDER_STATES = new Set(["SHIPPING", "SHIPPED"]);
const MIRAKL_VALID_WOO_LINE_STATES = new Set(["SHIPPING", "SHIPPED", "INCIDENT_OPEN"]);

interface MiraklChannelMeta {
  paymentMethod: string;
  fallbackEmail: string;
  sourceDomain: string;
  externalOrderMetaKey: string;
}

const MIRAKL_CHANNEL_META: Record<string, MiraklChannelMeta> = {
  pccomponentes: {
    paymentMethod: "pccom_mirakl",
    fallbackEmail: "no-reply@pccomponentes.com",
    sourceDomain: "pccomponentes.com",
    externalOrderMetaKey: "ID Pedido PcCom",
  },
  mediamarkt: {
    paymentMethod: "mmktsaturn_mirakl",
    fallbackEmail: "no-reply@mediamarktsaturn.net",
    sourceDomain: "mediamarktsaturn.net",
    externalOrderMetaKey: "ID Pedido MediaMarkt",
  },
  carrefour: {
    paymentMethod: "carrefour_mirakl",
    fallbackEmail: "no-reply@carrefour.es",
    sourceDomain: "carrefour.es",
    externalOrderMetaKey: "ID Pedido Carrefour",
  },
  phonehouse: {
    paymentMethod: "phonehouse_mirakl",
    fallbackEmail: "no-reply@phonehouse.es",
    sourceDomain: "phonehouse.es",
    externalOrderMetaKey: "ID Pedido PhoneHouse",
  },
  worten: {
    paymentMethod: "worten_mirakl",
    fallbackEmail: "no-reply@worten.es",
    sourceDomain: "worten.es",
    externalOrderMetaKey: "ID Pedido Worten",
  },
};

function toNumber(value: unknown, fallback = 0): number {
  const num = typeof value === "number" ? value : Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(num) ? num : fallback;
}

function cleanStr(value: unknown, maxLen = 200): string {
  return String(value ?? "").trim().slice(0, maxLen);
}

/** Strips a configured trailing id_suffix (e.g. "001") from KuantoKusta sellerProductId/offerSku. */
export function stripOrderIdSuffix(rawId: string, suffix?: string | null): string {
  const clean = rawId.trim();
  const cleanSuffix = (suffix ?? "").trim();
  if (!clean || !cleanSuffix) return clean;
  if (clean.length > cleanSuffix.length && clean.endsWith(cleanSuffix)) {
    return clean.slice(0, -cleanSuffix.length);
  }
  return clean;
}

/** Extracts customer NIF/CIF/VAT from Mirakl order additional fields or shipping additional_info. */
export function extractMiraklNif(order: MiraklOrder): string {
  const fields = Array.isArray(order.order_additional_fields) ? order.order_additional_fields : [];
  for (const code of ["mms-customer-tax-id", "customer-tax-id", "billing-nif", "nif", "dni"]) {
    const match = fields.find((f) => f.code.toLowerCase() === code);
    const val = cleanStr(match?.value, 64);
    if (val) return val;
  }

  const infoCandidates = [
    order.customer?.shipping_address?.additional_info,
    order.customer?.billing_address?.additional_info,
  ];
  for (const raw of infoCandidates) {
    if (!raw) continue;
    const cleaned = String(raw)
      .replace(/^(?:nif|dni|cif|vat)\s*:\s*/i, "")
      .trim();
    if (cleaned) return cleaned.slice(0, 64);
  }
  return "";
}

function mapMiraklAddress(
  addr: MiraklOrderAddress | null | undefined,
  fallbackEmail: string
): NormalizedOrderAddress | null {
  if (!addr) return null;
  const street1 = cleanStr(addr.street_1, 200);
  const city = cleanStr(addr.city, 120);
  if (!street1 && !city) return null;

  return {
    first_name: cleanStr(addr.firstname, 100),
    last_name: cleanStr(addr.lastname, 100),
    company: cleanStr(addr.company, 120),
    address_1: street1,
    address_2: cleanStr(addr.street_2, 200),
    city,
    state: cleanStr(addr.state, 100),
    postcode: cleanStr(addr.zip_code, 32),
    country: cleanStr(addr.country_iso_code || addr.country || "ES", 12),
    phone: cleanStr(addr.phone, 40),
    email: fallbackEmail,
  };
}

function mapMiraklLine(line: MiraklOrderLine): NormalizedOrderLine {
  const qty = Math.max(1, Math.floor(toNumber(line.quantity, 1)));
  const unitPrice = toNumber(line.price_unit ?? line.price, 0);
  const rawPrice = toNumber(line.price, 0);
  // Mirakl OR11 `price` is line total (unit * qty) while `price_unit` is per-unit; handle both safely
  const lineTotal =
    line.price_unit != null ? Number((unitPrice * qty).toFixed(2)) : Number(rawPrice.toFixed(2));
  const resolvedUnit = line.price_unit != null ? unitPrice : Number((lineTotal / qty).toFixed(2));

  return {
    externalLineId: cleanStr(line.order_line_id, 120),
    sku: cleanStr(line.offer_sku || line.product_sku, 120),
    wooProductIdHint: null,
    title: cleanStr(line.product_title || line.offer_sku || "Producto", 240),
    quantity: qty,
    unitPrice: resolvedUnit,
    lineTotal,
    state: cleanStr(line.order_line_state, 64),
  };
}

export function normalizeMiraklOrder(
  order: MiraklOrder,
  channelKey: string,
  channelLabel: string
): NormalizedMarketplaceOrder {
  const meta = MIRAKL_CHANNEL_META[channelKey] ?? {
    paymentMethod: `${channelKey}_mirakl`,
    fallbackEmail: `no-reply@${channelKey}.com`,
    sourceDomain: `${channelKey}.com`,
    externalOrderMetaKey: `ID Pedido ${channelLabel}`,
  };

  const state = cleanStr(order.order_state, 64).toUpperCase();
  const action =
    state === "WAITING_ACCEPTANCE"
      ? "pending_acceptance"
      : MIRAKL_READY_ORDER_STATES.has(state)
      ? "ready_for_woo"
      : "ignore";

  const rawLines = Array.isArray(order.order_lines) ? order.order_lines : [];
  const selectedLines =
    action === "ready_for_woo"
      ? rawLines.filter((l) => MIRAKL_VALID_WOO_LINE_STATES.has(cleanStr(l.order_line_state, 64).toUpperCase()))
      : rawLines;

  const billing = mapMiraklAddress(order.customer?.billing_address, meta.fallbackEmail);
  const shipping = mapMiraklAddress(order.customer?.shipping_address, meta.fallbackEmail);
  const customerName =
    cleanStr(
      `${order.customer?.firstname ?? billing?.first_name ?? ""} ${order.customer?.lastname ?? billing?.last_name ?? ""}`,
      140
    ) || "Cliente Marketplace";

  return {
    channelKey,
    channelLabel,
    externalOrderId: cleanStr(order.order_id, 120),
    externalState: state,
    action,
    createdAt: order.created_date ? cleanStr(order.created_date, 64) : null,
    currency: cleanStr(order.currency_iso_code || "EUR", 8).toUpperCase(),
    totalPrice: Number(toNumber(order.total_price ?? order.price, 0).toFixed(2)),
    customerName,
    customerNif: extractMiraklNif(order),
    billing,
    shipping,
    shippingCompany: cleanStr(order.shipping_company, 120),
    shippingTracking: cleanStr(order.shipping_tracking, 120),
    shippingTrackingUrl: cleanStr(order.shipping_tracking_url, 300),
    paymentMethod: meta.paymentMethod,
    paymentMethodTitle: channelLabel,
    sourceDomain: meta.sourceDomain,
    externalOrderMetaKey: meta.externalOrderMetaKey,
    lines: selectedLines.map(mapMiraklLine),
  };
}

function splitFullName(fullName: string): { first_name: string; last_name: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const first_name = parts.shift() ?? "";
  return { first_name, last_name: parts.join(" ") };
}

function mapKkAddress(
  addr: KuantoKustaRawAddress | null | undefined,
  fallbackPhone = ""
): NormalizedOrderAddress | null {
  if (!addr) return null;
  const street1 = cleanStr(addr.address1, 200);
  const city = cleanStr(addr.city, 120);
  if (!street1 && !city) return null;
  const { first_name, last_name } = splitFullName(cleanStr(addr.customerName, 140));
  return {
    first_name,
    last_name,
    company: "",
    address_1: street1,
    address_2: cleanStr(addr.address2, 200),
    city,
    state: "",
    postcode: cleanStr(addr.zipCode, 32),
    country: cleanStr(addr.country || "PT", 12),
    phone: cleanStr(addr.contact || fallbackPhone, 40),
    email: "no-reply@kuantokusta.pt",
  };
}

export function normalizeKuantoKustaOrder(
  order: KuantoKustaRawOrder,
  idSuffix?: string | null
): NormalizedMarketplaceOrder {
  const state = cleanStr(order.orderState, 64);
  const action =
    state === "Waiting Approval"
      ? "pending_acceptance"
      : state === "Approved"
      ? "ready_for_woo"
      : "ignore";

  const deliveryPhone = cleanStr(order.deliveryAddress?.contact, 40);
  const billing = mapKkAddress(order.billingAddress, deliveryPhone);
  const shipping = mapKkAddress(order.deliveryAddress, deliveryPhone);
  const rawProducts = Array.isArray(order.products) ? order.products : [];

  const lines: NormalizedOrderLine[] = rawProducts.map((p, idx) => {
    const rawId = cleanStr(p.sellerProductId || p.offerSku, 120);
    const stripped = stripOrderIdSuffix(rawId, idSuffix);
    const numericId = /^\d+$/.test(stripped) ? Number.parseInt(stripped, 10) : null;
    const qty = Math.max(1, Math.floor(toNumber(p.quantity, 1)));
    const unitPrice = Number(toNumber(p.price, 0).toFixed(2));
    return {
      externalLineId: `${cleanStr(order.orderId, 80)}-${idx + 1}`,
      sku: stripped || rawId,
      wooProductIdHint: numericId,
      title: cleanStr(p.name || rawId || "Producto KuantoKusta", 240),
      quantity: qty,
      unitPrice,
      lineTotal: Number((unitPrice * qty).toFixed(2)),
      state: cleanStr(p.state || state, 64),
    };
  });

  return {
    channelKey: "kuantokusta",
    channelLabel: "KuantoKusta",
    externalOrderId: cleanStr(order.orderId, 120),
    externalState: state,
    action,
    createdAt: order.createdAt ? cleanStr(order.createdAt, 64) : null,
    currency: "EUR",
    totalPrice: Number(toNumber(order.totalPrice, 0).toFixed(2)),
    customerName: cleanStr(order.billingAddress?.customerName || order.deliveryAddress?.customerName, 140) || "Cliente KuantoKusta",
    customerNif: cleanStr(order.billingAddress?.vat, 64),
    billing,
    shipping,
    shippingCompany: "",
    shippingTracking: "",
    shippingTrackingUrl: "",
    paymentMethod: "kuantokusta",
    paymentMethodTitle: "KuantoKusta",
    sourceDomain: "kuantokusta.pt",
    externalOrderMetaKey: "ID Pedido KuantoKusta",
    lines,
  };
}
