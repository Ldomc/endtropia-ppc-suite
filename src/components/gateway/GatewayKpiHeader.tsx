"use client";

import { formatEur } from "@/lib/format";

interface GatewayKpiHeaderProps {
  totalAttempts: number;
  totalPaidOrders: number;
  totalPendingOrders: number;
  totalFailedOrders: number;
  totalPaidRevenue: number;
  totalTrappedRevenue: number;
  totalEstimatedFees: number;
  globalApprovalPct: number;
}

export function GatewayKpiHeader({
  totalAttempts,
  totalPaidOrders,
  totalPendingOrders,
  totalFailedOrders,
  totalPaidRevenue,
  totalTrappedRevenue,
  totalEstimatedFees,
  globalApprovalPct,
}: GatewayKpiHeaderProps) {
  const totalAttemptedVolume = totalPaidRevenue + totalTrappedRevenue;
  const trappedSharePct =
    totalAttemptedVolume > 0
      ? (totalTrappedRevenue / totalAttemptedVolume) * 100
      : 0;
  const feeSharePct =
    totalPaidRevenue > 0 ? (totalEstimatedFees / totalPaidRevenue) * 100 : 0;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono">
      <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
        <small className="block text-[11px] text-muted-foreground font-sans">
          Intentos
        </small>
        <b className="text-lg font-bold text-foreground">
          {totalAttempts}
        </b>
        <span className="block text-[10px] text-muted-foreground">
          {totalPaidOrders} aprobados
        </span>
      </div>

      <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
        <small className="block text-[11px] text-muted-foreground font-sans">
          Aprobación global
        </small>
        <b className="text-lg font-bold text-foreground">
          {globalApprovalPct.toFixed(1)}%
        </b>
        <span className="block text-[10px] text-muted-foreground truncate">
          {totalPendingOrders} pend. · {totalFailedOrders} fall.
        </span>
      </div>

      <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
        <small className="block text-[11px] text-muted-foreground font-sans">
          Cobrado
        </small>
        <b className="text-lg font-bold text-foreground">
          {formatEur(totalPaidRevenue, true)}
        </b>
        <span className="block text-[10px] text-emerald-600 dark:text-emerald-400">
          Liquidado
        </span>
      </div>

      <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
        <small className="block text-[11px] text-muted-foreground font-sans">
          Sin cobrar
        </small>
        <b className="text-lg font-bold text-amber-600 dark:text-amber-400">
          {formatEur(totalTrappedRevenue, true)}
        </b>
        <span className="block text-[10px] text-muted-foreground">
          {trappedSharePct.toFixed(1)}% de intentado
        </span>
      </div>

      <div className="rounded-xl border border-border bg-card p-3 shadow-xs col-span-2 sm:col-span-1">
        <small className="block text-[11px] text-muted-foreground font-sans">
          Comisión est.
        </small>
        <b className="text-lg font-bold text-foreground">
          {formatEur(totalEstimatedFees)}
        </b>
        <span className="block text-[10px] text-muted-foreground">
          {totalPaidRevenue > 0
            ? `${feeSharePct.toFixed(2)}% del cobrado`
            : "sin cobros"}
        </span>
      </div>
    </div>
  );
}
