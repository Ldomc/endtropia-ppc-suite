import type { ChannelExpense } from "../../types/domain.ts";
import {
  DEFAULT_GATEWAY_COMMISSIONS,
  estimateGatewayFee,
  normalizeChannelSlug,
  resolveGatewayKey,
} from "./commissions.ts";
import type {
  AttributionCrossFlowRow,
  GatewayMetricRow,
  MultichannelPnLRow,
  MultichannelPnLSummary,
  OrdersKpiSummary,
  PlatformAttributionRow,
  PlatformDetailItem,
} from "./orderMetrics.ts";

export interface RawSqlPlatformDetailItem {
  detail: string;
  orders: number;
  revenue: number;
  orderIds: number[];
}

export interface RawSqlPlatformRow {
  platform: string;
  firstTouchOrders: number;
  firstTouchRevenue: number;
  lastTouchOrders: number;
  lastTouchRevenue: number;
  assistedOrders: number;
  firstDetails?: RawSqlPlatformDetailItem[];
  lastDetails?: RawSqlPlatformDetailItem[];
}

export interface RawSqlCrossFlowRow {
  fromPlatform: string;
  toPlatform: string;
  orders: number;
  revenue: number;
}

export interface RawSqlGatewayRow {
  paymentMethod: string;
  paymentMethodTitle: string;
  totalAttempts: number;
  paidOrders: number;
  failedOrders: number;
  paidRevenue: number;
  trappedRevenue: number;
}

export interface RawSqlKpiBundle {
  kpi: OrdersKpiSummary;
  platforms: RawSqlPlatformRow[];
  crossFlow?: RawSqlCrossFlowRow[];
  gateways: RawSqlGatewayRow[];
  distinctPlatforms: string[];
}

export const EMPTY_KPI_SUMMARY: OrdersKpiSummary = {
  totalOrders: 0,
  paidOrders: 0,
  failedOrders: 0,
  pendingOrders: 0,
  paidRevenue: 0,
  failedRevenue: 0,
  aov: 0,
  closeRatePct: 0,
  avgDaysToPurchase: 0,
};

function mapDetailItems(items?: RawSqlPlatformDetailItem[]): PlatformDetailItem[] {
  if (!items || !Array.isArray(items)) return [];
  return items.map((i) => ({
    detail: i.detail || "Sin detalle",
    orders: Number(i.orders) || 0,
    revenue: Number(Number(i.revenue || 0).toFixed(2)),
    orderIds: Array.isArray(i.orderIds) ? i.orderIds.map(Number) : [],
  }));
}

export function mapSqlPlatforms(rows: readonly RawSqlPlatformRow[]): PlatformAttributionRow[] {
  const bySlug = new Map<string, PlatformAttributionRow>();

  for (const r of rows) {
    const slug = normalizeChannelSlug(r.platform);
    const existing = bySlug.get(slug) ?? {
      platform: r.platform || "Directo",
      slug,
      firstTouchOrders: 0,
      firstTouchRevenue: 0,
      lastTouchOrders: 0,
      lastTouchRevenue: 0,
      assistedOrders: 0,
      assistedRatePct: 0,
    };
    existing.firstTouchOrders += Number(r.firstTouchOrders) || 0;
    existing.firstTouchRevenue += Number(r.firstTouchRevenue) || 0;
    existing.lastTouchOrders += Number(r.lastTouchOrders) || 0;
    existing.lastTouchRevenue += Number(r.lastTouchRevenue) || 0;
    existing.assistedOrders += Number(r.assistedOrders) || 0;
    if (r.firstDetails) existing.firstDetails = (existing.firstDetails ?? []).concat(mapDetailItems(r.firstDetails));
    if (r.lastDetails) existing.lastDetails = (existing.lastDetails ?? []).concat(mapDetailItems(r.lastDetails));
    bySlug.set(slug, existing);
  }

  return Array.from(bySlug.values())
    .map((row) => ({
      ...row,
      firstTouchRevenue: Number(row.firstTouchRevenue.toFixed(2)),
      lastTouchRevenue: Number(row.lastTouchRevenue.toFixed(2)),
      assistedRatePct:
        row.firstTouchOrders > 0
          ? Number(((row.assistedOrders / row.firstTouchOrders) * 100).toFixed(1))
          : 0,
      firstDetails: row.firstDetails
        ? [...row.firstDetails].sort((a, b) => b.orders - a.orders)
        : [],
      lastDetails: row.lastDetails
        ? [...row.lastDetails].sort((a, b) => b.orders - a.orders)
        : [],
    }))
    .sort((a, b) => b.firstTouchRevenue - a.firstTouchRevenue);
}

export function mapSqlCrossFlow(
  rows: readonly RawSqlCrossFlowRow[] | undefined
): AttributionCrossFlowRow[] {
  if (!rows || rows.length === 0) return [];
  return rows.map((r) => ({
    fromPlatform: r.fromPlatform || "Directo",
    toPlatform: r.toPlatform || "Directo",
    orders: Number(r.orders) || 0,
    revenue: Number(Number(r.revenue || 0).toFixed(2)),
  }));
}

export function mapSqlGateways(
  rows: readonly RawSqlGatewayRow[],
  customCommissions?: Record<string, { label?: string; percentRate: number; fixedFeeEur: number }>
): GatewayMetricRow[] {
  const byKey = new Map<string, GatewayMetricRow>();

  for (const r of rows) {
    const key = resolveGatewayKey(r.paymentMethod, r.paymentMethodTitle);
    const customRule = customCommissions?.[key];
    const defaultRule = DEFAULT_GATEWAY_COMMISSIONS[key];
    const cleanTitle = (r.paymentMethodTitle ?? "").trim();
    const label =
      customRule?.label ||
      (cleanTitle !== "" ? cleanTitle : null) ||
      defaultRule?.label ||
      (r.paymentMethod || "Sin pasarela");
    const existing = byKey.get(key) ?? {
      key,
      label,
      totalAttempts: 0,
      paidOrders: 0,
      pendingOrders: 0,
      failedOrders: 0,
      approvalRatePct: 0,
      pendingRatePct: 0,
      rejectionRatePct: 0,
      paidRevenue: 0,
      trappedRevenue: 0,
      estimatedFeesEur: 0,
    };

    const totalAttempts = Number(r.totalAttempts) || 0;
    const paidOrders = Number(r.paidOrders) || 0;
    const failedOrders = Number(r.failedOrders) || 0;
    const paidRevenue = Number(r.paidRevenue) || 0;
    existing.totalAttempts += totalAttempts;
    existing.paidOrders += paidOrders;
    existing.failedOrders += failedOrders;
    existing.pendingOrders += Math.max(0, totalAttempts - paidOrders - failedOrders);
    existing.paidRevenue += paidRevenue;
    existing.trappedRevenue += Number(r.trappedRevenue) || 0;

    // Use custom store commission if defined, otherwise default benchmark
    const rule = customRule ?? defaultRule;
    if (rule && paidRevenue > 0) {
      existing.estimatedFeesEur +=
        paidRevenue * rule.percentRate + paidOrders * rule.fixedFeeEur;
    } else if (paidRevenue > 0) {
      existing.estimatedFeesEur += estimateGatewayFee(
        r.paymentMethod,
        r.paymentMethodTitle,
        paidRevenue
      );
    }

    byKey.set(key, existing);
  }

  return Array.from(byKey.values())
    .map((row) => ({
      ...row,
      approvalRatePct:
        row.totalAttempts > 0
          ? Number(((row.paidOrders / row.totalAttempts) * 100).toFixed(1))
          : 0,
      pendingRatePct:
        row.totalAttempts > 0
          ? Number(((row.pendingOrders / row.totalAttempts) * 100).toFixed(1))
          : 0,
      rejectionRatePct:
        row.totalAttempts > 0
          ? Number(((row.failedOrders / row.totalAttempts) * 100).toFixed(1))
          : 0,
      paidRevenue: Number(row.paidRevenue.toFixed(2)),
      trappedRevenue: Number(row.trappedRevenue.toFixed(2)),
      estimatedFeesEur: Number(row.estimatedFeesEur.toFixed(2)),
    }))
    .sort((a, b) => b.paidRevenue - a.paidRevenue);
}

export function computePnLFromAggregates(
  kpi: OrdersKpiSummary,
  platforms: readonly PlatformAttributionRow[],
  expenses: readonly ChannelExpense[]
): MultichannelPnLSummary {
  const bySlug = new Map<string, MultichannelPnLRow>();

  for (const row of platforms) {
    bySlug.set(row.slug, {
      slug: row.slug,
      channelName: row.platform,
      spendEur: 0,
      firstTouchOrders: row.firstTouchOrders,
      lastTouchOrders: row.lastTouchOrders,
      firstTouchRevenue: row.firstTouchRevenue,
      cpaFirstTouch: null,
      cpaLastTouch: null,
      roasFirstTouch: null,
    });
  }

  for (const exp of expenses) {
    const slug = normalizeChannelSlug(exp.channel_slug);
    const existing = bySlug.get(slug) ?? {
      slug,
      channelName: exp.channel_name,
      spendEur: 0,
      firstTouchOrders: 0,
      lastTouchOrders: 0,
      firstTouchRevenue: 0,
      cpaFirstTouch: null,
      cpaLastTouch: null,
      roasFirstTouch: null,
    };
    existing.spendEur += Number(exp.cost_eur) || 0;
    bySlug.set(slug, existing);
  }

  const rows = Array.from(bySlug.values())
    .map((row) => {
      const spend = Number(row.spendEur.toFixed(2));
      return {
        ...row,
        spendEur: spend,
        cpaFirstTouch:
          spend > 0 && row.firstTouchOrders > 0
            ? Number((spend / row.firstTouchOrders).toFixed(2))
            : null,
        cpaLastTouch:
          spend > 0 && row.lastTouchOrders > 0
            ? Number((spend / row.lastTouchOrders).toFixed(2))
            : null,
        roasFirstTouch:
          spend > 0 ? Number((row.firstTouchRevenue / spend).toFixed(2)) : null,
      };
    })
    .sort((a, b) => b.spendEur - a.spendEur || b.firstTouchRevenue - a.firstTouchRevenue);

  const totalSpendEur = Number(
    rows.reduce((acc, r) => acc + r.spendEur, 0).toFixed(2)
  );

  return {
    totalPaidRevenue: kpi.paidRevenue,
    totalPaidOrders: kpi.paidOrders,
    totalSpendEur,
    mer:
      totalSpendEur > 0 ? Number((kpi.paidRevenue / totalSpendEur).toFixed(2)) : null,
    blendedCpa:
      totalSpendEur > 0 && kpi.paidOrders > 0
        ? Number((totalSpendEur / kpi.paidOrders).toFixed(2))
        : null,
    rows,
  };
}
