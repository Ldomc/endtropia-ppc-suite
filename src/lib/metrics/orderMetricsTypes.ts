export interface OrdersKpiSummary {
  totalOrders: number;
  paidOrders: number;
  failedOrders: number;
  pendingOrders: number;
  paidRevenue: number;
  failedRevenue: number;
  aov: number;
  closeRatePct: number;
  avgDaysToPurchase: number;
}

export type AttributionRole = "originator" | "closer" | "neutral" | "low_data";

export interface PlatformDetailItem {
  detail: string;
  orders: number;
  revenue: number;
  orderIds: number[];
}

export interface PlatformAttributionRow {
  platform: string;
  slug: string;
  firstTouchOrders: number;
  firstTouchRevenue: number;
  lastTouchOrders: number;
  lastTouchRevenue: number;
  assistedOrders: number;
  assistedRatePct: number;
  firstDetails?: PlatformDetailItem[];
  lastDetails?: PlatformDetailItem[];
}

export interface AttributionCrossFlowRow {
  fromPlatform: string;
  toPlatform: string;
  orders: number;
  revenue: number;
}

export interface EnrichedAttributionRow extends PlatformAttributionRow {
  role: AttributionRole;
  roleLabel: string;
  netRevenueDelta: number;
  netRevenueDeltaPct: number;
  isFinancingSuspect: boolean;
}

export interface GatewayMetricRow {
  key: string;
  label: string;
  totalAttempts: number;
  paidOrders: number;
  pendingOrders: number;
  failedOrders: number;
  approvalRatePct: number;
  pendingRatePct: number;
  rejectionRatePct: number;
  paidRevenue: number;
  trappedRevenue: number;
  estimatedFeesEur: number;
}

export interface MultichannelPnLRow {
  slug: string;
  channelName: string;
  spendEur: number;
  firstTouchOrders: number;
  lastTouchOrders: number;
  firstTouchRevenue: number;
  cpaFirstTouch: number | null;
  cpaLastTouch: number | null;
  roasFirstTouch: number | null;
}

export interface MultichannelPnLSummary {
  totalPaidRevenue: number;
  totalPaidOrders: number;
  totalSpendEur: number;
  mer: number | null;
  blendedCpa: number | null;
  rows: MultichannelPnLRow[];
}
