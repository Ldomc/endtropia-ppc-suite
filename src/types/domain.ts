export type StoreRole = "owner" | "admin" | "viewer";

export type LeadStatus = "pending" | "contacted" | "recovered" | "discarded" | "fraud";

export type PeriodKey =
  | "7d"
  | "30d"
  | "90d"
  | "this_month"
  | "last_month"
  | "this_year"
  | "all"
  | "custom";

export interface CustomGatewayFee {
  label?: string;
  percentRate: number;
  fixedFeeEur: number;
}

export interface Store {
  id: string;
  slug: string;
  name: string;
  domain: string | null;
  currency: string;
  platform: string;
  active: boolean;
  custom_commissions?: Record<string, CustomGatewayFee>;
  created_at: string;
}

export interface StoreAccess extends Store {
  role: StoreRole;
}

export interface AuthUserSummary {
  id: string;
  email: string;
  name: string | null;
  isSuperAdmin?: boolean;
}

export interface OrderRecord {
  id: number;
  store_id: string;
  woo_order_id: number;
  revenue: number;
  currency: string;
  status: string;
  first_platform: string;
  first_detail: string | null;
  last_platform: string;
  last_detail: string | null;
  device_type: string | null;
  utm_source: string | null;
  utm_campaign: string | null;
  days_to_purchase: number;
  payment_method: string | null;
  payment_method_title: string | null;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  customer_dni?: string | null;
  customer_address?: string | null;
  customer_city: string | null;
  customer_postcode?: string | null;
  customer_ip?: string | null;
  lead_status: LeadStatus;
  crm_notes?: string | null;
  custom_fields?: Record<string, unknown>;
  ordered_at: string;
}

export interface ChannelExpense {
  id: string;
  store_id: string;
  channel_slug: string;
  channel_name: string;
  period_year: number;
  period_month: number;
  cost_eur: number;
  invoice_number: string | null;
  notes: string | null;
}

export interface HeatmapCell {
  dayOfWeek: number;
  hourOfDay: number;
  totalOrders: number;
  paidOrders: number;
  paidRevenue: number;
}

export interface DailyMetricRow {
  date: string;
  dayOfWeek: number;
  dayOfMonth: number;
  totalOrders: number;
  paidOrders: number;
  paidRevenue: number;
}

export interface CityMetricRow {
  city: string;
  totalOrders: number;
  paidOrders: number;
  paidRevenue: number;
  aov: number;
  sharePct?: number;
}

export interface DeviceMetricRow {
  device: string;
  totalOrders: number;
  paidOrders: number;
  paidRevenue: number;
  aov: number;
  sharePct?: number;
}

export interface PeriodComparison {
  revenueGrowthPct: number | null;
  paidOrdersGrowthPct: number | null;
  aovGrowthPct: number | null;
  closeRateDiffPp: number | null;
}

export interface AdvancedInsightsData {
  heatmap: HeatmapCell[];
  daily: DailyMetricRow[];
  cities: CityMetricRow[];
  devices: DeviceMetricRow[];
  comparison: PeriodComparison;
}

