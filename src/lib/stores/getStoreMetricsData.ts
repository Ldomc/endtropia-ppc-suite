import { analyzeStoreFraudRadar, type FraudRadarSummary } from "@/lib/fraud/fraudRadar";
import type { FraudOrderInput } from "@/lib/fraud/identityMatching";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import type {
  GatewayMetricRow,
  MultichannelPnLSummary,
  OrdersKpiSummary,
  PlatformAttributionRow,
} from "@/lib/metrics/orderMetrics";
import { filterExpensesByPeriod, getPeriodBounds } from "@/lib/metrics/periods";
import {
  EMPTY_KPI_SUMMARY,
  computePnLFromAggregates,
  mapSqlGateways,
  mapSqlPlatforms,
  type RawSqlKpiBundle,
} from "@/lib/metrics/sqlBundleMappers";
import type { ChannelExpense, OrderRecord, PeriodKey } from "@/types/domain";

export const ORDERS_PAGE_SIZE = 25;

export const ORDER_LIST_COLUMNS =
  "id,store_id,woo_order_id,revenue,currency,status,first_platform,first_detail,last_platform,last_detail,device_type,utm_source,utm_campaign,days_to_purchase,payment_method,payment_method_title,customer_name,customer_email,customer_phone,customer_dni,customer_ip,customer_city,lead_status,ordered_at";

const EXPENSE_COLUMNS =
  "id,store_id,channel_slug,channel_name,period_year,period_month,cost_eur,invoice_number,notes";

const RADAR_COLUMNS =
  "id,woo_order_id,revenue,currency,status,customer_name,customer_email,customer_phone,customer_dni,customer_ip,ordered_at";

export interface StoreDashboardData {
  kpi: OrdersKpiSummary;
  attribution: PlatformAttributionRow[];
  gateways: GatewayMetricRow[];
  pnl: MultichannelPnLSummary;
  fraudRadar: FraudRadarSummary;
  expenses: ChannelExpense[];
  distinctPlatforms: string[];
  initialOrders: OrderRecord[];
  initialOrdersTotal: number;
  latestOrder: {
    wooOrderId: number;
    status: string;
    orderedAt: string;
  } | null;
}

export async function getStoreMetricsData(
  storeId: string,
  period: PeriodKey,
  customStart?: string | null,
  customEnd?: string | null
): Promise<StoreDashboardData> {
  const insforge = await createInsForgeServerClient();
  const { start, end } = getPeriodBounds(period, new Date(), customStart, customEnd);
  const startIso = start?.toISOString() ?? null;
  const endIso = end?.toISOString() ?? null;

  let ordersQuery = insforge.database
    .from("orders")
    .select(ORDER_LIST_COLUMNS, { count: "exact" })
    .eq("store_id", storeId)
    .order("ordered_at", { ascending: false })
    .range(0, ORDERS_PAGE_SIZE - 1);

  // ponytail: scans up to 2500 compact identity rows for period radar; move to background fraud rollup job when a single store exceeds 2500 orders/period.
  let radarQuery = insforge.database
    .from("orders")
    .select(RADAR_COLUMNS)
    .eq("store_id", storeId)
    .order("ordered_at", { ascending: false })
    .limit(2500);

  if (startIso) {
    ordersQuery = ordersQuery.gte("ordered_at", startIso);
    radarQuery = radarQuery.gte("ordered_at", startIso);
  }
  if (endIso) {
    ordersQuery = ordersQuery.lt("ordered_at", endIso);
    radarQuery = radarQuery.lt("ordered_at", endIso);
  }

  const [bundleRes, ordersRes, expensesRes, radarRes, storeRes] = await Promise.all([
    insforge.database.rpc("get_store_kpi_bundle", {
      p_store_id: storeId,
      p_start: startIso,
      p_end: endIso,
    }),
    ordersQuery,
    insforge.database
      .from("channel_expenses")
      .select(EXPENSE_COLUMNS)
      .eq("store_id", storeId)
      .order("period_year", { ascending: false })
      .order("period_month", { ascending: false })
      .limit(500),
    radarQuery,
    insforge.database
      .from("stores")
      .select("custom_commissions")
      .eq("id", storeId)
      .maybeSingle(),
  ]);

  const rawBundle = (bundleRes.data ?? null) as RawSqlKpiBundle | null;
  const kpi: OrdersKpiSummary = rawBundle?.kpi
    ? {
        totalOrders: Number(rawBundle.kpi.totalOrders) || 0,
        paidOrders: Number(rawBundle.kpi.paidOrders) || 0,
        failedOrders: Number(rawBundle.kpi.failedOrders) || 0,
        pendingOrders: Number(rawBundle.kpi.pendingOrders) || 0,
        paidRevenue: Number(rawBundle.kpi.paidRevenue) || 0,
        failedRevenue: Number(rawBundle.kpi.failedRevenue) || 0,
        aov: Number(rawBundle.kpi.aov) || 0,
        closeRatePct: Number(rawBundle.kpi.closeRatePct) || 0,
        avgDaysToPurchase: Number(rawBundle.kpi.avgDaysToPurchase) || 0,
      }
    : EMPTY_KPI_SUMMARY;

  const customCommissions = (storeRes.data?.custom_commissions ?? undefined) as
    | Record<string, { label?: string; percentRate: number; fixedFeeEur: number }>
    | undefined;

  const attribution = mapSqlPlatforms(rawBundle?.platforms ?? []);
  const gateways = mapSqlGateways(rawBundle?.gateways ?? [], customCommissions);

  const allExpenses = ((expensesRes.data ?? []) as unknown as ChannelExpense[]).map(
    (row) => ({ ...row, cost_eur: Number(row.cost_eur) || 0 })
  );
  const periodExpenses = filterExpensesByPeriod(allExpenses, period);
  const pnl = computePnLFromAggregates(kpi, attribution, periodExpenses);

  const initialOrders = ((ordersRes.data ?? []) as unknown as OrderRecord[]).map(
    (row) => ({
      ...row,
      revenue: Number(row.revenue) || 0,
      days_to_purchase: Number(row.days_to_purchase) || 0,
    })
  );

  const radarOrders = ((radarRes.data ?? []) as unknown as FraudOrderInput[]).map(
    (row) => ({ ...row, revenue: Number(row.revenue) || 0 })
  );
  const fraudRadar = analyzeStoreFraudRadar(radarOrders);

  return {
    kpi,
    attribution,
    gateways,
    pnl,
    fraudRadar,
    expenses: periodExpenses,
    distinctPlatforms: rawBundle?.distinctPlatforms ?? [],
    initialOrders,
    initialOrdersTotal: ordersRes.count ?? initialOrders.length,
    latestOrder:
      initialOrders.length > 0 && initialOrders[0]
        ? {
            wooOrderId: initialOrders[0].woo_order_id,
            status: initialOrders[0].status,
            orderedAt: initialOrders[0].ordered_at,
          }
        : null,
  };
}
