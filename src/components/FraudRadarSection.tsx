"use client";

import {
  AlertTriangle,
  CreditCard,
  Filter,
  Phone,
  ShieldAlert,
  TrendingDown,
  Zap,
} from "lucide-react";
import { formatEur } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FraudRadarSummary } from "@/lib/fraud/fraudRadar";

interface FraudRadarSectionProps {
  radar: FraudRadarSummary;
  onSelectFilter: (label: string, orderIds: number[]) => void;
}

export function FraudRadarSection({
  radar,
  onSelectFilter,
}: FraudRadarSectionProps) {
  return (
    <section
      aria-labelledby="fraud-radar-heading"
      className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex items-center gap-3">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 shadow-sm shadow-rose-500/10">
            <ShieldAlert className="h-5 w-5" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-rose-500 animate-ping opacity-75" />
          </span>
          <div>
            <h2
              id="fraud-radar-heading"
              className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2"
            >
              <span>Centinela Antifraude & Rescate Comercial</span>
              <Badge variant="destructive" className="px-1.5 py-0 text-[10px] uppercase font-mono">
                Live Radar
              </Badge>
            </h2>
            <p className="text-xs text-muted-foreground">
              Detección de ráfagas IP (≥4 fallos), multi-identidad (DNI/tel/IP), y rescate comercial de carritos
            </p>
          </div>
        </div>

        {radar.allRescueOrderIds.length > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onSelectFilter(
                `Rescate Comercial (${radar.rescueCount} clientes)`,
                radar.allRescueOrderIds
              )
            }
            className="gap-2 border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-200 hover:bg-amber-500/20 hover:text-amber-800 dark:hover:text-white hover:border-amber-500/60 transition-all"
          >
            <Phone className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
            <span>Filtrar rescate ({radar.rescueCount})</span>
          </Button>
        ) : null}
      </header>

      {/* 4 Cards Grid */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Tasa de Rechazo */}
        <div className="group rounded-xl border border-border/80 bg-card p-4 transition-all duration-200 hover:border-rose-500/30">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="text-[11px] uppercase tracking-wider font-medium">Tasa de Rechazo</span>
            <TrendingDown className="h-4 w-4 text-rose-500 dark:text-rose-400" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-foreground">
            {radar.rejectionRatePct.toFixed(1)}%
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {radar.failedCount + radar.cancelledCount} fallidos de {radar.totalOrders} intentos
          </p>
        </div>

        {/* Capital En Riesgo */}
        <div className="group rounded-xl border border-border/80 bg-card p-4 transition-all duration-200 hover:border-amber-500/30">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="text-[11px] uppercase tracking-wider font-medium">Capital En Riesgo</span>
            <CreditCard className="h-4 w-4 text-amber-500 dark:text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-amber-600 dark:text-amber-300">
            {formatEur(radar.failedRevenue, true)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            En pedidos fallidos o cancelados
          </p>
        </div>

        {/* Rescate Comercial */}
        <button
          type="button"
          disabled={radar.allRescueOrderIds.length === 0}
          onClick={() =>
            onSelectFilter(
              `Rescate Comercial (${radar.rescueCount} clientes)`,
              radar.allRescueOrderIds
            )
          }
          className="group rounded-xl border border-border/80 bg-card p-4 text-left transition-all duration-200 hover:border-amber-500/60 hover:bg-muted/60 disabled:cursor-default disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="text-[11px] uppercase tracking-wider font-medium text-amber-600 dark:text-amber-300">
              Rescate Comercial
            </span>
            <Phone className="h-4 w-4 text-amber-500 dark:text-amber-400 transition-transform group-hover:scale-110" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-amber-600 dark:text-amber-300">
            {radar.rescueCount}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            ≥2 fallos sin compra cobrada (WhatsApp)
          </p>
        </button>

        {/* Ráfagas & Multi-Identidad */}
        <button
          type="button"
          disabled={radar.allIncidentOrderIds.length === 0}
          onClick={() =>
            onSelectFilter(
              `Alertas & Ráfagas (${radar.incidentsCount})`,
              radar.allIncidentOrderIds
            )
          }
          className="group rounded-xl border border-indigo-500/30 bg-indigo-500/10 dark:bg-indigo-950/20 p-4 text-left transition-all duration-200 hover:border-indigo-400 hover:bg-indigo-500/20 dark:hover:bg-indigo-950/40 disabled:cursor-default disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
        >
          <div className="flex items-center justify-between text-xs text-indigo-700 dark:text-indigo-200">
            <span className="text-[11px] uppercase tracking-wider font-medium">
              Ráfagas & Bot Attacks
            </span>
            <Zap className="h-4 w-4 text-indigo-500 dark:text-indigo-400 transition-transform group-hover:scale-110" />
          </div>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-foreground">
            {radar.incidentsCount}
          </p>
          <p className="mt-1 flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-300">
            <Filter className="h-3 w-3" />
            <span>{radar.allIncidentOrderIds.length} pedidos vinculados</span>
          </p>
        </button>
      </div>

      {/* Incidentes Auditados */}
      {radar.recentAlerts.length > 0 ? (
        <div className="space-y-2 border-t border-border/80 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Incidentes Auditados ({radar.recentAlerts.length})
            </h3>
            <span className="text-[11px] text-muted-foreground">
              Haz clic en un incidente para filtrar la tabla
            </span>
          </div>
          <ul className="grid gap-2 md:grid-cols-2">
            {radar.recentAlerts.map((alert, idx) => (
              <li key={`${alert.type}-${idx}`}>
                <button
                  type="button"
                  onClick={() => onSelectFilter(alert.title, alert.orderIds)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-border/80 bg-card px-3.5 py-2.5 text-left text-xs transition-all duration-200 hover:border-rose-500/50 hover:bg-muted group"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <AlertTriangle
                      className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${
                        alert.type === "IDENTITY_MISMATCH"
                          ? "text-rose-500 dark:text-rose-400"
                          : alert.type === "BOT_ATTACK"
                          ? "text-indigo-500 dark:text-indigo-400"
                          : "text-amber-500 dark:text-amber-400"
                      }`}
                    />
                    <span className="truncate text-foreground group-hover:text-foreground font-medium">
                      {alert.title}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono tabular-nums text-muted-foreground group-hover:text-foreground font-semibold">
                    {formatEur(alert.amount, true)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Sin anomalías críticas detectadas en el periodo actual.
        </p>
      )}
    </section>
  );
}
