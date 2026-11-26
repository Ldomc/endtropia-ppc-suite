// Endtropia Hub — Marketplace Orders Workspace UI Types

import type { OrderAutoAcceptSettings } from "@/lib/marketplaces/orders/settings";
import type { MarketplaceOrderRecord } from "@/lib/marketplaces/orders/types";

export interface ChannelOrderReadiness {
  key: string;
  label: string;
  family: string;
  moduleEnabled: boolean;
  channelEnabled: boolean;
  hasOrderCredentials: boolean;
}

export interface ActiveReservationRow {
  id: string;
  product_id: string;
  sku: string | null;
  product_title: string;
  channel_key: string;
  quantity: number;
  order_reference: string | null;
  expires_at: string;
  created_at: string;
}

export interface OrdersWorkspaceApiPayload {
  module_enabled: boolean;
  can_manage: boolean;
  settings: OrderAutoAcceptSettings;
  channel_readiness: ChannelOrderReadiness[];
  woo_base_url: string | null;
  woo_connected: boolean;
  telegram_configured: boolean;
  active_reservations_qty: number;
  active_reservations: ActiveReservationRow[];
  insufficient_stock_count: number;
  orders: MarketplaceOrderRecord[];
}
