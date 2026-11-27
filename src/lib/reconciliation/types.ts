// Endtropia Hub — Semantic Stock & Title Reconciliation Domain Types (Isla 6B)

export type ReconciliationSeverity = "critical" | "warning" | "info";

export type ReconciliationCategory =
  | "stock_status_drift"
  | "oversell_risk"
  | "stale_reservation"
  | "semantic_title_mismatch"
  | "missing_ean_or_sku"
  | "channel_sync_error";

export interface ReconciliationProductInput {
  id: string;
  woo_product_id: number;
  sku: string | null;
  ean: string | null;
  title: string;
  condition: "new" | "refurbished";
  product_type: "simple" | "variable" | "variation";
  regular_price: number;
  stock_quantity: number;
  stock_status: "instock" | "outofstock" | "onbackorder";
  status: "publish" | "draft" | "pending" | "private";
  sync_status: "synced" | "pending" | "error";
  last_sync_error: string | null;
  attributes: Record<string, unknown>;
}

export interface ReconciliationOverrideInput {
  product_id: string;
  channel_key: string;
  custom_title: string | null;
  safety_stock: number;
  publish_status: "published" | "paused" | "excluded";
  sync_status: "synced" | "pending" | "error";
  last_sync_error: string | null;
}

export interface ReconciliationReservationInput {
  id: string;
  product_id: string;
  channel_key: string;
  quantity: number;
  order_reference: string | null;
  status: "reserved" | "committed" | "released";
  expires_at: string;
  created_at: string;
}

export interface ReconciliationFinding {
  id: string;
  productId: string;
  wooProductId: number;
  sku: string;
  title: string;
  channelKey: string | null;
  severity: ReconciliationSeverity;
  category: ReconciliationCategory;
  detail: string;
  suggestedAction: string;
  stockQuantity: number;
  reservedQuantity: number;
}

export interface ReconciliationReservationSummary extends ReconciliationReservationInput {
  productTitle: string;
  productSku: string;
  isExpired: boolean;
}

export interface ReconciliationReport {
  storeId: string;
  moduleEnabled: boolean;
  generatedAt: string;
  auditedProducts: number;
  activeReservationsCount: number;
  staleReservationsCount: number;
  totals: Record<ReconciliationSeverity, number>;
  byCategory: Record<ReconciliationCategory, number>;
  findings: ReconciliationFinding[];
  reservations: ReconciliationReservationSummary[];
}
