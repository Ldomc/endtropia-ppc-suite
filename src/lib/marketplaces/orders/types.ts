// Endtropia Hub — Unified Marketplace Orders & Auto-Acceptance Types (Phase 6A)
// Shared domain contract across Mirakl (OR11/OR21), KuantoKusta KMS, and future channels

import { z } from "zod";

export const marketplaceOrderSyncStatusSchema = z.enum([
  "pending_acceptance",
  "accepted",
  "woo_synced",
  "insufficient_stock",
  "manual_resolved",
  "failed",
]);
export type MarketplaceOrderSyncStatus = z.infer<typeof marketplaceOrderSyncStatusSchema>;

export type NormalizedOrderAction = "pending_acceptance" | "ready_for_woo" | "ignore";

export interface NormalizedOrderAddress {
  first_name: string;
  last_name: string;
  company: string;
  address_1: string;
  address_2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  phone: string;
  email: string;
}

export interface NormalizedOrderLine {
  externalLineId: string;
  sku: string;
  wooProductIdHint: number | null;
  title: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  state: string;
}

export interface NormalizedMarketplaceOrder {
  channelKey: string;
  channelLabel: string;
  externalOrderId: string;
  externalState: string;
  action: NormalizedOrderAction;
  createdAt: string | null;
  currency: string;
  totalPrice: number;
  customerName: string;
  customerNif: string;
  billing: NormalizedOrderAddress | null;
  shipping: NormalizedOrderAddress | null;
  shippingCompany: string;
  shippingTracking: string;
  shippingTrackingUrl: string;
  paymentMethod: string;
  paymentMethodTitle: string;
  sourceDomain: string;
  externalOrderMetaKey: string;
  commissionTotal?: number | null;
  servicePointName?: string;
  lines: NormalizedOrderLine[];
}

export interface WooOrderLinePayload {
  product_id: number | null;
  sku: string;
  title: string;
  quantity: number;
  subtotal: string;
  total: string;
}

export interface WooCreateOrderPayload {
  external_order_id: string;
  channel_key: string;
  channel_label: string;
  status: "processing" | "on-hold";
  payment_method: string;
  payment_method_title: string;
  set_paid: boolean;
  customer_nif: string;
  billing: NormalizedOrderAddress;
  shipping: Omit<NormalizedOrderAddress, "email">;
  line_items: WooOrderLinePayload[];
  meta_data: Array<{ key: string; value: string }>;
}

export interface MarketplaceOrderAdapter {
  readonly channelKey: string;
  readonly channelLabel: string;
  fetchRecentOrders(lookbackHours?: number): Promise<NormalizedMarketplaceOrder[]>;
  acceptOrder(order: NormalizedMarketplaceOrder): Promise<void>;
}

export interface StockShortageItem {
  product_id?: string | null;
  sku: string;
  title: string;
  requested: number;
  available: number;
  reason: string;
}

export interface OrderProcessItemResult {
  externalOrderId: string;
  channelKey: string;
  outcome:
    | "accepted"
    | "woo_synced"
    | "insufficient_stock"
    | "skipped_already_synced"
    | "skipped_manual_resolved"
    | "skipped_incomplete_address"
    | "skipped_disabled_rule"
    | "skipped_ignored"
    | "failed";
  wooOrderId?: number;
  error?: string;
}

export interface ChannelOrdersRunResult {
  channelKey: string;
  channelLabel: string;
  fetched: number;
  accepted: number;
  wooSynced: number;
  insufficientStock: number;
  skipped: number;
  failed: number;
  error?: string;
  items: OrderProcessItemResult[];
}

export interface StoreOrdersRunResult {
  ok: boolean;
  storeId: string;
  moduleEnabled: boolean;
  channels: ChannelOrdersRunResult[];
  error?: string;
}

export interface MarketplaceOrderRecord {
  id: string;
  store_id: string;
  channel_key: string;
  external_order_id: string;
  external_state: string;
  sync_status: MarketplaceOrderSyncStatus;
  woo_order_id: number | null;
  total_price: number;
  currency: string;
  customer_name: string | null;
  product_title: string | null;
  lines_summary: Array<{
    sku: string;
    title: string;
    quantity: number;
    unitPrice?: number;
  }>;
  external_created_at: string | null;
  accepted_at: string | null;
  woo_synced_at: string | null;
  alert_sent_at: string | null;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface PimProductMatch {
  id: string;
  woo_product_id: number;
  sku: string | null;
  title: string;
  product_type: string;
}

export interface ExistingMarketplaceOrderState {
  external_order_id: string;
  sync_status: MarketplaceOrderSyncStatus;
  woo_order_id: number | null;
  accepted_at: string | null;
  alert_sent_at: string | null;
}

export interface ReserveStockResult {
  ok: boolean;
  already_reserved?: boolean;
  shortages?: StockShortageItem[];
  error?: string;
}

export interface UpsertOrderStatePayload {
  external_order_id: string;
  external_state: string;
  sync_status: MarketplaceOrderSyncStatus;
  woo_order_id?: number | null;
  total_price: number;
  currency: string;
  customer_name: string;
  product_title: string;
  lines_summary: Array<{ sku: string; title: string; quantity: number; unitPrice: number }>;
  external_created_at: string | null;
  accepted_at?: string | null;
  woo_synced_at?: string | null;
  alert_sent_at?: string | null;
  last_error: string | null;
}

export interface WooUpdatedStockItem {
  woo_product_id: number;
  stock_quantity: number;
}

export interface OrderEngineDeps {
  storeName: string;
  findProductForLine: (line: NormalizedOrderLine) => PimProductMatch | null;
  getExistingOrders: (externalOrderIds: string[]) => Promise<Map<string, ExistingMarketplaceOrderState>>;
  upsertOrderState: (row: UpsertOrderStatePayload) => Promise<void>;
  reserveStock: (
    orderReference: string,
    items: Array<{ product_id: string; quantity: number }>
  ) => Promise<ReserveStockResult>;
  releaseReservations: (orderReference: string) => Promise<void>;
  commitReservations: (orderReference: string, updatedStocks?: WooUpdatedStockItem[]) => Promise<void>;
  injectWooOrder: (
    payload: WooCreateOrderPayload
  ) => Promise<{ wooOrderId: number; duplicate: boolean; updatedStocks?: WooUpdatedStockItem[] }>;
  sendTelegramAlert: (htmlText: string) => Promise<boolean>;
}
