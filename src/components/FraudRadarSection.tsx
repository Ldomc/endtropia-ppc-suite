"use client";

import { AlertTriangle, CreditCard, Filter, Phone, ShieldAlert, TrendingDown, Zap } from "lucide-react";
import { formatEur } from "@/lib/format";
import type { FraudRadarSummary } from "@/lib/fraud/fraudRadar";

interface FraudRadarSectionProps {
  radar: FraudRadarSummary;
  onSelectFilter: (label: string, orderIds: number[]) => void;
}

export function FraudRadarSection({ radar, onSelectFilter }: FraudRadarSectionProps) {
  return (
    <section
      aria-labelledby="fraud-radar-heading"
      className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/20 bg-rose-500/10 text-rose-400">
            <ShieldAlert className="h-4 w-4" />
          </span>
          <div>
            <h2 id="fraud-radar-heading" className="text-sm font-semibold text-white">
              Centinela Antifraude & Radar de Rescate Comercial
            </h2>
            <p className="text-xs text-slate-400">
              Ráfagas IP (≥4 fallos), multi-identidad (teléfono o IP), fricción email (≥3) y rescate (≥2 fallos sin compra)
            </p>
          </div>
        </div>

        {radar.allRescueOrderIds.length > 0 ? (
          <button
            type="button"
            onClick={() =>
              onSelectFilter(
                `Rescate Comercial (${radar.rescueCount} clientes)`,
                radar.allRescueOrderIds
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/20"
          >
            <Phone className="h-3.5 w-3.5 text-amber-400" />
            Filtrar rescate ({radar.rescueCount})
          </button>
        ) : null}
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tasa de Rechazo</span>
            <TrendingDown className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">
            {radar.rejectionRatePct.toFixed(1)}%
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {radar.failedCount + radar.cancelledCount} fallidos/cancelados de {radar.totalOrders}
          </p>
        </article>

        <article className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Capital En Riesgo</span>
            <CreditCard className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-amber-300">
            {formatEur(radar.failedRevenue, true)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">En pedidos fallidos o cancelados</p>
        </article>

        <button
          type="button"
          disabled={radar.allRescueOrderIds.length === 0}
          onClick={() =>
            onSelectFilter(
              `Rescate Comercial (${radar.rescueCount} clientes)`,
              radar.allRescueOrderIds
            )
          }
          className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5 text-left transition hover:border-amber-500/50 disabled:cursor-default disabled:opacity-70"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Rescate Comercial</span>
            <Phone className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-amber-300">
            {radar.rescueCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">≥2 fallos sin compra cobrada</p>
        </button>

        <button
          type="button"
          disabled={radar.allIncidentOrderIds.length === 0}
          onClick={() =>
            onSelectFilter(
              `Alertas & Ráfagas (${radar.incidentsCount})`,
              radar.allIncidentOrderIds
            )
          }
          className="rounded-lg border border-indigo-500/30 bg-indigo-950/30 p-3.5 text-left transition hover:border-indigo-400 disabled:cursor-default disabled:opacity-70"
        >
          <div className="flex items-center justify-between text-xs text-indigo-200">
            <span>Ráfagas & Multi-Identidad</span>
            <Zap className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">
            {radar.incidentsCount}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-indigo-300">
            <Filter className="h-3 w-3" />
            {radar.allIncidentOrderIds.length} pedidos vinculados
          </p>
        </button>
      </div>

      {radar.recentAlerts.length > 0 ? (
        <div className="space-y-2 border-t border-slate-800/80 pt-4">
          <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Incidentes Auditados ({radar.recentAlerts.length})
          </h3>
          <ul className="grid gap-2 md:grid-cols-2">
            {radar.recentAlerts.map((alert, idx) => (
              <li key={`${alert.type}-${idx}`}>
                <button
                  type="button"
                  onClick={() => onSelectFilter(alert.title, alert.orderIds)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-left text-xs transition hover:border-rose-500/40 hover:bg-slate-900"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <AlertTriangle
                      className={`h-3.5 w-3.5 shrink-0 ${
                        alert.type === "IDENTITY_MISMATCH"
                          ? "text-rose-400"
                          : alert.type === "BOT_ATTACK"
                            ? "text-indigo-400"
                            : "text-amber-400"
                      }`}
                    />
                    <span className="truncate text-slate-200">{alert.title}</span>
                  </span>
                  <span className="shrink-0 font-mono tabular-nums text-slate-400">
                    {formatEur(alert.amount, true)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-xs text-slate-500">
          Sin anomalías críticas detectadas en el periodo actual.
        </p>
      )}
    </section>
  );
}
