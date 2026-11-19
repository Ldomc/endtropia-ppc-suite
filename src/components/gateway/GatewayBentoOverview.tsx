"use client";

import { formatEur } from "@/lib/format";
import type { GatewayMetricRow } from "@/lib/metrics/orderMetrics";

interface GatewayBentoOverviewProps {
  gateways: GatewayMetricRow[];
  totalAttempts: number;
  totalPaidOrders: number;
  totalPendingOrders: number;
  totalFailedOrders: number;
  totalPaidRevenue: number;
  totalTrappedRevenue: number;
}

export function GatewayBentoOverview({
  gateways,
  totalAttempts,
  totalPaidOrders,
  totalPendingOrders,
  totalFailedOrders,
  totalPaidRevenue,
  totalTrappedRevenue,
}: GatewayBentoOverviewProps) {
  const globalApprovalPct =
    totalAttempts > 0 ? (totalPaidOrders / totalAttempts) * 100 : 0;
  const globalPendingPct =
    totalAttempts > 0 ? (totalPendingOrders / totalAttempts) * 100 : 0;
  const globalFailedPct =
    totalAttempts > 0 ? (totalFailedOrders / totalAttempts) * 100 : 0;

  const totalVolume = totalPaidRevenue + totalTrappedRevenue;
  const cobradoPer100 =
    totalVolume > 0 ? Math.round((totalPaidRevenue / totalVolume) * 100) : 0;
  const sinCobrarPer100 =
    totalVolume > 0 ? Math.round((totalTrappedRevenue / totalVolume) * 100) : 0;

  // Gateways sorted by trapped revenue
  const lostGateways = [...gateways]
    .filter((g) => g.trappedRevenue > 0)
    .sort((a, b) => b.trappedRevenue - a.trappedRevenue);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
      {/* 1. ¿Dónde se queda el dinero? (span 7) */}
      <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col justify-between">
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            ¿Dónde se queda el dinero?
          </h3>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
              {formatEur(totalTrappedRevenue, true)}
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              sin cobrar, por pasarela
            </span>
          </div>

          {/* Tall Stacked Bar of Lost Capital */}
          <div className="mt-3.5 h-5 w-full rounded-full bg-muted/60 overflow-hidden flex gap-0.5">
            {lostGateways.map((gw, idx) => {
              const sharePct =
                totalTrappedRevenue > 0
                  ? (gw.trappedRevenue / totalTrappedRevenue) * 100
                  : 0;
              const opacity = Math.max(0.25, 1 - idx * 0.16);

              return (
                <div
                  key={gw.key}
                  style={{
                    width: `${sharePct}%`,
                    backgroundColor: `rgba(245, 158, 11, ${opacity})`,
                  }}
                  className="h-full transition-all duration-300"
                  title={`${gw.label}: ${formatEur(gw.trappedRevenue, true)} (${sharePct.toFixed(1)}%)`}
                />
              );
            })}
          </div>

          {/* 2-Column List of Bleeding Gateways */}
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-mono">
            {lostGateways.map((gw, idx) => {
              const sharePct =
                totalTrappedRevenue > 0
                  ? (gw.trappedRevenue / totalTrappedRevenue) * 100
                  : 0;
              const opacity = Math.max(0.25, 1 - idx * 0.16);

              return (
                <li
                  key={gw.key}
                  className="flex items-center justify-between text-foreground py-0.5 border-b border-border/40 last:border-b-0"
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      style={{ backgroundColor: `rgba(245, 158, 11, ${opacity})` }}
                      className="h-2.5 w-2.5 rounded-xs shrink-0"
                    />
                    <span className="truncate font-semibold">{gw.label}</span>
                  </span>
                  <span className="shrink-0 text-muted-foreground font-semibold">
                    {formatEur(gw.trappedRevenue, true)}{" "}
                    <span className="text-[11px] text-muted-foreground/80 font-normal">
                      · {sharePct.toFixed(1)}%
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* 2. Embudo Global (span 5) */}
      <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col justify-between">
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Embudo global
          </h3>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
              {globalApprovalPct.toFixed(1)}%
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              de {totalAttempts} intentos aprobados
            </span>
          </div>

          {/* Tall 3-Segment Global Bar */}
          <div className="mt-3.5 h-5 w-full rounded-full bg-muted/60 overflow-hidden flex gap-0.5">
            {globalApprovalPct > 0 ? (
              <div
                style={{ width: `${globalApprovalPct}%` }}
                className="h-full bg-emerald-500"
                title={`Aprobados: ${globalApprovalPct.toFixed(1)}%`}
              />
            ) : null}
            {globalPendingPct > 0 ? (
              <div
                style={{ width: `${globalPendingPct}%` }}
                className="h-full bg-sky-500"
                title={`Pendientes: ${globalPendingPct.toFixed(1)}%`}
              />
            ) : null}
            {globalFailedPct > 0 ? (
              <div
                style={{ width: `${globalFailedPct}%` }}
                className="h-full bg-rose-500"
                title={`Fallidos: ${globalFailedPct.toFixed(1)}%`}
              />
            ) : null}
          </div>

          {/* 3 Stats (Aprobados, Pendientes, Fallidos) */}
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="text-emerald-600 dark:text-emerald-400">
              <b className="block text-sm sm:text-base font-bold">
                {globalApprovalPct.toFixed(1)}%
              </b>
              <span className="text-[11px] text-muted-foreground">
                {totalPaidOrders} aprobados
              </span>
            </div>
            <div className="text-sky-600 dark:text-sky-400">
              <b className="block text-sm sm:text-base font-bold">
                {globalPendingPct.toFixed(1)}%
              </b>
              <span className="text-[11px] text-muted-foreground">
                {totalPendingOrders} pendientes
              </span>
            </div>
            <div className="text-rose-600 dark:text-rose-400">
              <b className="block text-sm sm:text-base font-bold">
                {globalFailedPct.toFixed(1)}%
              </b>
              <span className="text-[11px] text-muted-foreground">
                {totalFailedOrders} fallidos
              </span>
            </div>
          </div>
        </div>

        {/* Comparison: Por cada 100 € intentados */}
        <div className="mt-4 pt-3 border-t border-border/60 grid grid-cols-2 gap-3 text-xs font-mono">
          <div>
            <small className="block text-[11px] text-muted-foreground">
              Por cada 100 € intentados
            </small>
            <b className="text-sm font-bold text-foreground">
              {cobradoPer100} € cobrados
            </b>
          </div>
          <div>
            <small className="block text-[11px] text-muted-foreground">
              Y se quedan
            </small>
            <b className="text-sm font-bold text-amber-600 dark:text-amber-400">
              {sinCobrarPer100} € sin cobrar
            </b>
          </div>
        </div>
      </div>
    </div>
  );
}
