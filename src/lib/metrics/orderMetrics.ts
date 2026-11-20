import type { ChannelExpense, OrderRecord } from "../../types/domain.ts";
import {
  DEFAULT_GATEWAY_COMMISSIONS,
  FAILED_ORDER_STATUSES,
  PAID_ORDER_STATUSES,
  estimateGatewayFee,
  normalizeChannelSlug,
  resolveGatewayKey,
} from "./commissions.ts";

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

export interface PlatformAttributionRow {
  platform: string;
  slug: string;
  firstTouchOrders: number;
  firstTouchRevenue: number;
  lastTouchOrders: number;
  lastTouchRevenue: number;
  assistedOrders: number;
  assistedRatePct: number;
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

const r2 = (n: number) => Number(n.toFixed(2));
const r1 = (n: number) => Number(n.toFixed(1));

export function computeOrdersKpis(orders: readonly OrderRecord[]): OrdersKpiSummary {
  let paidOrders = 0;
  let failedOrders = 0;
  let pendingOrders = 0;
  let paidRevenue = 0;
  let failedRevenue = 0;
  let daysSum = 0;

  for (const order of orders) {
    const rev = Number(order.revenue) || 0;
    const status = order.status.toLowerCase();

    if (PAID_ORDER_STATUSES.has(status)) {
      paidOrders += 1;
      paidRevenue += rev;
      daysSum += Number(order.days_to_purchase) || 0;
    } else if (FAILED_ORDER_STATUSES.has(status)) {
      failedOrders += 1;
      failedRevenue += rev;
    } else {
      pendingOrders += 1;
    }
  }

  const totalOrders = orders.length;
  return {
    totalOrders,
    paidOrders,
    failedOrders,
    pendingOrders,
    paidRevenue: r2(paidRevenue),
    failedRevenue: r2(failedRevenue),
    aov: paidOrders > 0 ? r2(paidRevenue / paidOrders) : 0,
    closeRatePct: totalOrders > 0 ? r1((paidOrders / totalOrders) * 100) : 0,
    avgDaysToPurchase: paidOrders > 0 ? r1(daysSum / paidOrders) : 0,
  };
}

export function computePlatformAttribution(
  orders: readonly OrderRecord[]
): PlatformAttributionRow[] {
  const map = new Map<string, PlatformAttributionRow>();

  const ensure = (label: string) => {
    const clean = label.trim() || "Directo";
    const slug = normalizeChannelSlug(clean);
    let row = map.get(slug);
    if (!row) {
      row = {
        platform: clean,
        slug,
        firstTouchOrders: 0,
        firstTouchRevenue: 0,
        lastTouchOrders: 0,
        lastTouchRevenue: 0,
        assistedOrders: 0,
        assistedRatePct: 0,
      };
      map.set(slug, row);
    }
    return row;
  };

  for (const order of orders) {
    if (!PAID_ORDER_STATUSES.has(order.status.toLowerCase())) continue;
    const rev = Number(order.revenue) || 0;
    const firstRow = ensure(order.first_platform);
    const lastRow = ensure(order.last_platform || order.first_platform);

    firstRow.firstTouchOrders += 1;
    firstRow.firstTouchRevenue += rev;
    lastRow.lastTouchOrders += 1;
    lastRow.lastTouchRevenue += rev;

    if (firstRow.slug !== lastRow.slug || (Number(order.days_to_purchase) || 0) >= 1) {
      firstRow.assistedOrders += 1;
    }
  }

  return Array.from(map.values())
    .map((row) => ({
      ...row,
      firstTouchRevenue: r2(row.firstTouchRevenue),
      lastTouchRevenue: r2(row.lastTouchRevenue),
      assistedRatePct:
        row.firstTouchOrders > 0 ? r1((row.assistedOrders / row.firstTouchOrders) * 100) : 0,
    }))
    .sort((a, b) => b.firstTouchRevenue - a.firstTouchRevenue);
}

export function computeGatewayMetrics(
  orders: readonly OrderRecord[]
): GatewayMetricRow[] {
  const map = new Map<string, GatewayMetricRow>();

  for (const order of orders) {
    const key = resolveGatewayKey(order.payment_method, order.payment_method_title);
    const fallbackLabel =
      DEFAULT_GATEWAY_COMMISSIONS[key]?.label ??
      (order.payment_method_title || order.payment_method || "Sin pasarela");
    let row = map.get(key);
    if (!row) {
      row = {
        key,
        label: fallbackLabel,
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
      map.set(key, row);
    }

    const rev = Number(order.revenue) || 0;
    const status = order.status.toLowerCase();
    row.totalAttempts += 1;

    if (PAID_ORDER_STATUSES.has(status)) {
      row.paidOrders += 1;
      row.paidRevenue += rev;
      row.estimatedFeesEur += estimateGatewayFee(
        order.payment_method,
        order.payment_method_title,
        rev
      );
    } else if (FAILED_ORDER_STATUSES.has(status)) {
      row.failedOrders += 1;
      row.trappedRevenue += rev;
    } else {
      row.pendingOrders += 1;
    }
  }

  return Array.from(map.values())
    .map((row) => ({
      ...row,
      approvalRatePct: row.totalAttempts > 0 ? r1((row.paidOrders / row.totalAttempts) * 100) : 0,
      pendingRatePct: row.totalAttempts > 0 ? r1((row.pendingOrders / row.totalAttempts) * 100) : 0,
      rejectionRatePct: row.totalAttempts > 0 ? r1((row.failedOrders / row.totalAttempts) * 100) : 0,
      paidRevenue: r2(row.paidRevenue),
      trappedRevenue: r2(row.trappedRevenue),
      estimatedFeesEur: r2(row.estimatedFeesEur),
    }))
    .sort((a, b) => b.paidRevenue - a.paidRevenue);
}

export function computeMultichannelPnL(
  orders: readonly OrderRecord[],
  expenses: readonly ChannelExpense[]
): MultichannelPnLSummary {
  const attribution = computePlatformAttribution(orders);
  const bySlug = new Map<string, MultichannelPnLRow>();

  for (const row of attribution) {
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

  let totalPaidRevenue = 0;
  let totalPaidOrders = 0;
  for (const order of orders) {
    if (PAID_ORDER_STATUSES.has(order.status.toLowerCase())) {
      totalPaidOrders += 1;
      totalPaidRevenue += Number(order.revenue) || 0;
    }
  }

  const rows = Array.from(bySlug.values())
    .map((row) => {
      const spend = r2(row.spendEur);
      return {
        ...row,
        spendEur: spend,
        cpaFirstTouch: spend > 0 && row.firstTouchOrders > 0 ? r2(spend / row.firstTouchOrders) : null,
        cpaLastTouch: spend > 0 && row.lastTouchOrders > 0 ? r2(spend / row.lastTouchOrders) : null,
        roasFirstTouch: spend > 0 ? r2(row.firstTouchRevenue / spend) : null,
      };
    })
    .sort((a, b) => b.spendEur - a.spendEur || b.firstTouchRevenue - a.firstTouchRevenue);

  const totalSpendEur = r2(rows.reduce((acc, r) => acc + r.spendEur, 0));

  return {
    totalPaidRevenue: r2(totalPaidRevenue),
    totalPaidOrders,
    totalSpendEur,
    mer: totalSpendEur > 0 ? r2(totalPaidRevenue / totalSpendEur) : null,
    blendedCpa: totalSpendEur > 0 && totalPaidOrders > 0 ? r2(totalSpendEur / totalPaidOrders) : null,
    rows,
  };
}
