import { analyzeStoreFraudRadar, type FraudRadarSummary } from "@/lib/fraud/fraudRadar";
import type { FraudOrderInput } from "@/lib/fraud/identityMatching";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import {
  computePeriodComparison,
  normalizeCities,
  normalizeDevices,
} from "@/lib/metrics/advancedAnalytics";
import type {
  AttributionCrossFlowRow,
  GatewayMetricRow,
  MultichannelPnLSummary,
  OrdersKpiSummary,
  PlatformAttributionRow,
} from "@/lib/metrics/orderMetrics";
import {
  filterExpensesByPeriod,
  getPeriodBounds,
  getPreviousPeriodBounds,
} from "@/lib/metrics/periods";
import {
  EMPTY_KPI_SUMMARY,
  computePnLFromAggregates,
  mapSqlCrossFlow,
  mapSqlGateways,
  mapSqlPlatforms,
  type RawSqlKpiBundle,
} from "@/lib/metrics/sqlBundleMappers";
import type {
  AdvancedInsightsData,
  ChannelExpense,
  CityMetricRow,
  DailyMetricRow,
  DeviceMetricRow,
  HeatmapCell,
  OrderRecord,
  PeriodKey,
} from "@/types/domain";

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
  crossFlow: AttributionCrossFlowRow[];
  gateways: GatewayMetricRow[];
  pnl: MultichannelPnLSummary;
  fraudRadar: FraudRadarSummary;
  expenses: ChannelExpense[];
  distinctPlatforms: string[];
  initialOrders: OrderRecord[];
  initialOrdersTotal: number;
  advancedInsights: AdvancedInsightsData;
  latestOrder: {
    wooOrderId: number;
    status: string;
    orderedAt: string;
  } | null;
}

export interface StoreMetricsOptions {
  includeRadar?: boolean;
  includeInsights?: boolean;
  includeOrders?: boolean;
}

const METRICS_CACHE_TTL_MS = 25_000;
const metricsCache = new Map<string, { timestamp: number; data: StoreDashboardData }>();

export function invalidateMetricsCache(storeId?: string) {
  if (!storeId) {
    metricsCache.clear();
    return;
  }
  for (const key of metricsCache.keys()) {
    if (key.startsWith(`${storeId}:`)) {
      metricsCache.delete(key);
    }
  }
}

export async function getStoreMetricsData(
  storeId: string,
  period: PeriodKey,
  customStart?: string | null,
  customEnd?: string | null,
  options: StoreMetricsOptions = {}
): Promise<StoreDashboardData> {
  const includeRadar = options.includeRadar ?? true;
  const includeInsights = options.includeInsights ?? true;
  const includeOrders = options.includeOrders ?? true;

  const cacheKey = `${storeId}:${period}:${customStart ?? ""}:${customEnd ?? ""}:${includeRadar}:${includeInsights}:${includeOrders}`;
  const cached = metricsCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < METRICS_CACHE_TTL_MS) {
    return cached.data;
  }

  const insforge = await createInsForgeServerClient();
  const { start, end } = getPeriodBounds(period, new Date(), customStart, customEnd);
  const startIso = start?.toISOString() ?? null;
  const endIso = end?.toISOString() ?? null;

  const prevBounds = getPreviousPeriodBounds(period, new Date(), customStart, customEnd);
  const prevStartIso = prevBounds.start?.toISOString() ?? null;
  const prevEndIso = prevBounds.end?.toISOString() ?? null;

  let ordersQuery = insforge.database
    .from("orders")
    .select(ORDER_LIST_COLUMNS, { count: "exact" })
    .eq("store_id", storeId)
    .order("ordered_at", { ascending: false })
    .range(0, ORDERS_PAGE_SIZE - 1);
  if (startIso) ordersQuery = ordersQuery.gte("ordered_at", startIso);
  if (endIso) ordersQuery = ordersQuery.lt("ordered_at", endIso);

  let radarQuery = insforge.database
    .from("orders")
    .select(RADAR_COLUMNS)
    .eq("store_id", storeId)
    .order("ordered_at", { ascending: false })
    .limit(2500);
  if (startIso) radarQuery = radarQuery.gte("ordered_at", startIso);
  if (endIso) radarQuery = radarQuery.lt("ordered_at", endIso);

  const [
    bundleRes,
    prevBundleRes,
    insightsRes,
    ordersRes,
    expensesRes,
    radarRes,
    storeRes,
  ] = await Promise.all([
    insforge.database.rpc("get_store_kpi_bundle", {
      p_store_id: storeId,
      p_start: startIso,
      p_end: endIso,
    }),
    includeInsights && prevStartIso
      ? insforge.database.rpc("get_store_kpi_bundle", {
          p_store_id: storeId,
          p_start: prevStartIso,
          p_end: prevEndIso,
        })
      : Promise.resolve({ data: null }),
    includeInsights
      ? insforge.database.rpc("get_store_advanced_insights", {
          p_store_id: storeId,
          p_start: startIso,
          p_end: endIso,
        })
      : Promise.resolve({ data: null }),
    includeOrders ? ordersQuery : Promise.resolve({ data: null, count: 0 }),
    insforge.database
      .from("channel_expenses")
      .select(EXPENSE_COLUMNS)
      .eq("store_id", storeId)
      .order("period_year", { ascending: false })
      .order("period_month", { ascending: false })
      .limit(500),
    includeRadar ? radarQuery : Promise.resolve({ data: null }),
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

  const rawPrevBundle = (prevBundleRes.data ?? null) as RawSqlKpiBundle | null;
  const prevKpi: OrdersKpiSummary | null = rawPrevBundle?.kpi
    ? {
        totalOrders: Number(rawPrevBundle.kpi.totalOrders) || 0,
        paidOrders: Number(rawPrevBundle.kpi.paidOrders) || 0,
        failedOrders: Number(rawPrevBundle.kpi.failedOrders) || 0,
        pendingOrders: Number(rawPrevBundle.kpi.pendingOrders) || 0,
        paidRevenue: Number(rawPrevBundle.kpi.paidRevenue) || 0,
        failedRevenue: Number(rawPrevBundle.kpi.failedRevenue) || 0,
        aov: Number(rawPrevBundle.kpi.aov) || 0,
        closeRatePct: Number(rawPrevBundle.kpi.closeRatePct) || 0,
        avgDaysToPurchase: Number(rawPrevBundle.kpi.avgDaysToPurchase) || 0,
      }
    : null;

  interface RawInsightsPayload {
    heatmap?: HeatmapCell[];
    daily?: DailyMetricRow[];
    cities?: CityMetricRow[];
    devices?: DeviceMetricRow[];
  }
  const rawInsights = (insightsRes.data ?? null) as RawInsightsPayload | null;
  const advancedInsights: AdvancedInsightsData = {
    heatmap: rawInsights?.heatmap ?? [],
    daily: rawInsights?.daily ?? [],
    cities: normalizeCities(rawInsights?.cities ?? [], kpi.paidRevenue),
    devices: normalizeDevices(rawInsights?.devices ?? [], kpi.paidRevenue),
    comparison: computePeriodComparison(kpi, prevKpi),
  };

  const customCommissions = (storeRes.data?.custom_commissions ?? undefined) as
    | Record<string, { label?: string; percentRate: number; fixedFeeEur: number }>
    | undefined;

  const attribution = mapSqlPlatforms(rawBundle?.platforms ?? []);
  const crossFlow = mapSqlCrossFlow(rawBundle?.crossFlow);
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

  const result: StoreDashboardData = {
    kpi,
    attribution,
    crossFlow,
    gateways,
    pnl,
    fraudRadar,
    expenses: periodExpenses,
    distinctPlatforms: rawBundle?.distinctPlatforms ?? [],
    initialOrders,
    initialOrdersTotal: ordersRes.count ?? initialOrders.length,
    advancedInsights,
    latestOrder:
      initialOrders.length > 0 && initialOrders[0]
        ? {
            wooOrderId: initialOrders[0].woo_order_id,
            status: initialOrders[0].status,
            orderedAt: initialOrders[0].ordered_at,
          }
        : null,
  };

  if (metricsCache.size > 200) {
    const oldestKey = metricsCache.keys().next().value;
    if (oldestKey) metricsCache.delete(oldestKey);
  }
  metricsCache.set(cacheKey, { timestamp: Date.now(), data: result });

  return result;
}
