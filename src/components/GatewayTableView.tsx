"use client";

import { useMemo, useState } from "react";
import { formatEur } from "@/lib/format";
import {
  computeGatewayFlags,
  type GatewayFlagKind,
} from "@/lib/metrics/gatewayFlags";
import type { GatewayMetricRow } from "@/lib/metrics/orderMetrics";

interface GatewayTableViewProps {
  gateways: GatewayMetricRow[];
  totalTrappedRevenue: number;
}

type SortCriteria = "noc" | "n" | "ap";

function getFlagBadgeClass(kind: GatewayFlagKind): string {
  switch (kind) {
    case "bad":
      return "bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30";
    case "pend":
      return "bg-sky-500/15 text-sky-700 dark:text-sky-400 border border-sky-500/30";
    case "warn":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30";
    case "ok":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30";
    case "mute":
    default:
      return "bg-muted text-muted-foreground border border-border/60";
  }
}

export function GatewayTableView({
  gateways,
  totalTrappedRevenue,
}: GatewayTableViewProps) {
  const [sortKey, setSortKey] = useState<SortCriteria>("noc");

  const sortedGateways = useMemo(() => {
    return [...gateways].sort((a, b) => {
      if (sortKey === "noc") {
        return b.trappedRevenue - a.trappedRevenue;
      }
      if (sortKey === "n") {
        return b.totalAttempts - a.totalAttempts;
      }
      // Minor approval (with sample size tie breaker)
      const aSmall = a.totalAttempts < 30 ? 1 : 0;
      const bSmall = b.totalAttempts < 30 ? 1 : 0;
      if (aSmall !== bSmall) return aSmall - bSmall;
      return a.approvalRatePct - b.approvalRatePct;
    });
  }, [gateways, sortKey]);

  return (
    <div className="space-y-3">
      {/* Table Sorting Control */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2">
        <h3 className="text-xs font-semibold text-foreground">
          Por pasarela de pago
        </h3>

        <div className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setSortKey("noc")}
            className={`rounded-md px-2 py-1 font-medium transition-colors ${
              sortKey === "noc"
                ? "bg-card text-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Más capital sin cobrar
          </button>
          <button
            type="button"
            onClick={() => setSortKey("n")}
            className={`rounded-md px-2 py-1 font-medium transition-colors ${
              sortKey === "n"
                ? "bg-card text-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Más intentos
          </button>
          <button
            type="button"
            onClick={() => setSortKey("ap")}
            className={`rounded-md px-2 py-1 font-medium transition-colors ${
              sortKey === "ap"
                ? "bg-card text-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Menor aprobación
          </button>
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Rendimiento por pasarela de pago"
        className="table-scroll max-h-[440px] rounded-lg border border-border bg-card overflow-x-auto"
      >
        <table className="w-full border-separate border-spacing-0 text-left text-xs min-w-[700px]">
          <caption className="sr-only">
            Rendimiento por pasarela: aprobación, resultado, capital y comisiones
          </caption>
          <thead className="sticky top-0 z-10 bg-muted/90 backdrop-blur-sm text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" className="border-b border-border px-3.5 py-2.5">
                Pasarela
              </th>
              <th scope="col" className="border-b border-border px-3.5 py-2.5">
                Resultado de los intentos
              </th>
              <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                Cobrado
              </th>
              <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                Capital sin cobrar
              </th>
              <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                Comisión est.
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {sortedGateways.map((gw) => {
              const flags = computeGatewayFlags(gw);
              const shareOfTrapped =
                totalTrappedRevenue > 0
                  ? (gw.trappedRevenue / totalTrappedRevenue) * 100
                  : 0;
              const totalAttemptedEur = gw.paidRevenue + gw.trappedRevenue;
              const paidShareOfAttempted =
                totalAttemptedEur > 0
                  ? (gw.paidRevenue / totalAttemptedEur) * 100
                  : 0;

              const approvalPct = Math.min(100, Math.max(0, gw.approvalRatePct));
              const pendingPct = Math.min(100 - approvalPct, Math.max(0, gw.pendingRatePct));
              const failedPct = Math.min(
                100 - approvalPct - pendingPct,
                Math.max(0, gw.rejectionRatePct)
              );

              return (
                <tr key={gw.key} className="transition-colors hover:bg-muted/40">
                  {/* Col 1: Pasarela */}
                  <th scope="row" className="whitespace-nowrap px-3.5 py-3 font-medium text-foreground">
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{gw.label}</span>
                      <span className="text-[11px] text-muted-foreground font-mono">
                        {gw.totalAttempts} intentos
                      </span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {flags.map((f) => (
                          <span
                            key={f.label}
                            className={`rounded-full px-1.5 py-0.2 text-[9px] font-semibold ${getFlagBadgeClass(
                              f.kind
                            )}`}
                          >
                            {f.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </th>

                  {/* Col 2: Resultado de los intentos (Barra 3 segmentos + leyenda) */}
                  <td className="px-3.5 py-3 min-w-[200px]">
                    <div className="h-3 w-full rounded-full bg-muted/80 overflow-hidden flex gap-0.5">
                      {approvalPct > 0 ? (
                        <div
                          style={{ width: `${approvalPct}%` }}
                          className="h-full bg-emerald-500"
                        />
                      ) : null}
                      {pendingPct > 0 ? (
                        <div
                          style={{ width: `${pendingPct}%` }}
                          className="h-full bg-sky-500"
                        />
                      ) : null}
                      {failedPct > 0 ? (
                        <div
                          style={{ width: `${failedPct}%` }}
                          className="h-full bg-rose-500"
                        />
                      ) : null}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px]">
                      <span className="text-emerald-600 dark:text-emerald-400">
                        ✓ <b>{approvalPct.toFixed(0)}%</b> ({gw.paidOrders})
                      </span>
                      <span className="text-sky-600 dark:text-sky-400">
                        ◷ <b>{pendingPct.toFixed(0)}%</b> ({gw.pendingOrders})
                      </span>
                      <span className="text-rose-600 dark:text-rose-400">
                        ✕ <b>{failedPct.toFixed(0)}%</b> ({gw.failedOrders})
                      </span>
                    </div>
                  </td>

                  {/* Col 3: Cobrado */}
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                    <b className="block text-sm font-bold text-foreground">
                      {formatEur(gw.paidRevenue, true)}
                    </b>
                    <span className="text-[10px] text-muted-foreground">
                      {totalAttemptedEur > 0
                        ? `${paidShareOfAttempted.toFixed(0)}% de intentado`
                        : "—"}
                    </span>
                  </td>

                  {/* Col 4: Capital sin cobrar */}
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                    <b className="block text-sm font-bold text-amber-600 dark:text-amber-400">
                      {formatEur(gw.trappedRevenue, true)}
                    </b>
                    <span className="text-[10px] text-muted-foreground">
                      {shareOfTrapped.toFixed(1)}% del sin cobrar
                    </span>
                    <div className="mt-1 h-1.5 w-full bg-muted/80 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${Math.min(100, shareOfTrapped)}%` }}
                        className="h-full bg-amber-500"
                      />
                    </div>
                  </td>

                  {/* Col 5: Comisión estimada */}
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                    <b className="block text-sm font-semibold text-foreground">
                      {formatEur(gw.estimatedFeesEur)}
                    </b>
                    <span className="text-[10px] text-muted-foreground">
                      {gw.paidRevenue > 0 && gw.estimatedFeesEur > 0
                        ? `${((gw.estimatedFeesEur / gw.paidRevenue) * 100).toFixed(1)}% del cobrado`
                        : "sin tasa"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-muted-foreground font-mono">
        Aprobados + pendientes + fallidos suman los intentos de cada pasarela. &quot;Sin cobrar&quot; cuantifica pendientes y fallidos en euros.
      </p>
    </div>
  );
}
