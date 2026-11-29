export type ProductType = "simple" | "variable" | "variation";
export type ProductCondition = "new" | "refurbished";
export type StockStatus = "instock" | "outofstock" | "onbackorder";
export type ProductStatus = "publish" | "draft" | "pending" | "private";
export type SyncStatus = "synced" | "pending" | "error";

export interface ProductChannelStateSummary {
  channel_key: string;
  sync_status: "synced" | "omitted" | "error";
  published_price: number | null;
  published_stock: number | null;
  last_sync_error: string | null;
  last_synced_at: string;
}

export interface Product {
  id: string;
  store_id: string;
  woo_product_id: number;
  sku: string | null;
  ean: string | null;
  title: string;
  slug: string | null;
  product_url: string | null;
  description: string | null;
  short_description: string | null;
  brand: string | null;
  condition: ProductCondition;
  product_type: ProductType;
  parent_id: string | null;
  attributes: Record<string, unknown>;
  regular_price: number;
  sale_price: number | null;
  stock_quantity: number;
  stock_status: StockStatus;
  status: ProductStatus;
  vat_type: string;
  image_url: string | null;
  gallery_urls: string[];
  content_hash: string | null;
  version: number;
  sync_status: SyncStatus;
  last_sync_error: string | null;
  last_synced_at: string | null;
  channel_states?: ProductChannelStateSummary[];
  created_at: string;
  updated_at: string;
}

export interface ProductChannelOverride {
  id: string;
  store_id: string;
  product_id: string;
  channel_key: string;
  custom_title: string | null;
  custom_description: string | null;
  custom_price: number | null;
  safety_stock: number;
  publish_status: "published" | "paused" | "excluded";
  external_listing_id: string | null;
  marketplace_stock: number | null;
  sync_status: SyncStatus;
  last_sync_error: string | null;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface StockReservation {
  id: string;
  store_id: string;
  product_id: string;
  channel_key: string;
  quantity: number;
  order_reference: string | null;
  status: "reserved" | "committed" | "released";
  expires_at: string;
  created_at: string;
}

export interface StoreModule {
  store_id: string;
  module_key: string;
  enabled: boolean;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface SystemJob {
  id: string;
  store_id: string;
  job_type: string;
  payload: Record<string, unknown>;
  idempotency_key: string | null;
  status: "pending" | "processing" | "completed" | "failed";
  attempts: number;
  max_attempts: number;
  run_at: string;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface CatalogFilterParams {
  q?: string;
  status?: string;
  stock_status?: string;
  page?: number;
  limit?: number;
}
