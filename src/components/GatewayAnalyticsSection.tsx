"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  CreditCard,
  DollarSign,
  Eye,
  EyeOff,
  LayoutGrid,
  Sliders,
  Table as TableIcon,
} from "lucide-react";
import { GatewayCardGrid } from "@/components/GatewayCardGrid";
import { GatewayTableView } from "@/components/GatewayTableView";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatEur } from "@/lib/format";
import { generateGatewayExecutiveReport } from "@/lib/metrics/gatewayExecutive";
import type { GatewayMetricRow } from "@/lib/metrics/orderMetrics";

interface GatewayAnalyticsSectionProps {
  gateways: GatewayMetricRow[];
  storeSlug?: string;
}

export function GatewayAnalyticsSection({
  gateways,
  storeSlug,
}: GatewayAnalyticsSectionProps) {
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [isOpen, setIsOpen] = useState(true);
  const [showRecommendation, setShowRecommendation] = useState(true);

  const totalEstimatedFees = gateways.reduce(
    (sum, g) => sum + g.estimatedFeesEur,
    0
  );

  const report = useMemo(
    () => generateGatewayExecutiveReport(gateways),
    [gateways]
  );

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
            <CreditCard className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="gateway-analytics-heading"
              className="text-sm font-semibold text-foreground flex items-center gap-2"
            >
              <span>Métricas de Pasarelas de Pago</span>
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Aprobación, capital en limbo pendiente, fricción de cobro y comisiones estimadas
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View mode toggle */}
          <div className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5">
            <Button
              type="button"
              variant={viewMode === "cards" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("cards")}
              className={`h-7 px-2.5 text-xs gap-1.5 ${
                viewMode === "cards"
                  ? "bg-background text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground"
              }`}
            >
              <LayoutGrid className="h-3 w-3" />
              <span>Tarjetas</span>
            </Button>

            <Button
              type="button"
              variant={viewMode === "table" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("table")}
              className={`h-7 px-2.5 text-xs gap-1.5 ${
                viewMode === "table"
                  ? "bg-background text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground"
              }`}
            >
              <TableIcon className="h-3 w-3" />
              <span>Tabla</span>
            </Button>
          </div>

          <Badge
            variant="outline"
            className="gap-1 font-mono text-xs tabular-nums text-foreground border-border hidden sm:inline-flex"
          >
            <DollarSign className="h-3 w-3 text-amber-500" />
            <span>Comisiones est.: {formatEur(totalEstimatedFees)}</span>
          </Badge>

          {storeSlug ? (
            <Link
              href={`/stores?store=${encodeURIComponent(storeSlug)}`}
              className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-muted/60 px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              title="Configurar tasas acordadas por pasarela"
            >
              <Sliders className="h-3 w-3 text-indigo-500" />
              <span>Ajustar tasas</span>
            </Link>
          ) : null}

          {/* Toggle Recommendation Visibility */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowRecommendation((prev) => !prev)}
            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
            title={
              showRecommendation
                ? "Ocultar recomendación inteligente"
                : "Ver recomendación inteligente"
            }
            aria-label={
              showRecommendation
                ? "Ocultar recomendación inteligente"
                : "Ver recomendación inteligente"
            }
          >
            {showRecommendation ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-muted-foreground/50" />
            )}
          </Button>

          {/* Collapsible toggle */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsOpen((prev) => !prev)}
            className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1.5 px-2.5 border-border bg-card shadow-xs"
          >
            <span>{isOpen ? "Ocultar" : "Ver"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </Button>
        </div>
      </header>

      {isOpen ? (
        gateways.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">
            Sin datos de pasarelas en el periodo seleccionado.
          </p>
        ) : (
          <div className="space-y-3.5">
            {/* Dynamic Intelligent Recommendation Box (.read) */}
            {showRecommendation ? (
              <div className="border-l-4 border-indigo-600 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-r-xl p-3.5 space-y-1 text-xs">
                <p className="font-semibold text-foreground leading-snug">
                  {report.primary}
                </p>
                {report.secondary ? (
                  <p className="text-muted-foreground leading-snug">
                    {report.secondary}
                  </p>
                ) : null}
                {report.decision ? (
                  <p className="text-muted-foreground/90 italic pt-0.5 leading-snug">
                    {report.decision}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* 4 Mini KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
                <small className="block text-[11px] font-medium text-muted-foreground">
                  Intentos totales
                </small>
                <b className="font-mono text-lg font-bold text-foreground tabular-nums">
                  {report.totalAttempts}
                </b>
                <span className="block text-[10px] text-muted-foreground font-mono">
                  {report.globalApprovalPct.toFixed(1)}% aprobados
                </span>
              </div>

              <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
                <small className="block text-[11px] font-medium text-muted-foreground">
                  Cobrado
                </small>
                <b className="font-mono text-lg font-bold text-foreground tabular-nums">
                  {formatEur(report.totalPaidRevenue, true)}
                </b>
                <span className="block text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                  Capital liquidado
                </span>
              </div>

              <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
                <small className="block text-[11px] font-medium text-muted-foreground">
                  Sin cobrar / En espera
                </small>
                <b className="font-mono text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  {formatEur(report.totalTrappedRevenue, true)}
                </b>
                <span className="block text-[10px] text-muted-foreground font-mono">
                  Pendientes + fallidos
                </span>
              </div>

              <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
                <small className="block text-[11px] font-medium text-muted-foreground">
                  Comisión estimada
                </small>
                <b className="font-mono text-lg font-bold text-foreground tabular-nums">
                  {formatEur(report.totalEstimatedFees)}
                </b>
                <span className="block text-[10px] text-muted-foreground font-mono">
                  {report.totalPaidRevenue > 0
                    ? `${((report.totalEstimatedFees / report.totalPaidRevenue) * 100).toFixed(2)}% del cobrado`
                    : "Tasas acordadas"}
                </span>
              </div>
            </div>

            {viewMode === "cards" ? (
              <GatewayCardGrid gateways={gateways} />
            ) : (
              <GatewayTableView gateways={gateways} />
            )}
          </div>
        )
      ) : (
        <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>{gateways.length} pasarelas analizadas · Comisiones est.: {formatEur(totalEstimatedFees)}</span>
          <span className="text-[11px] text-indigo-500">Haz clic en &quot;Ver&quot; para desplegar análisis</span>
        </div>
      )}
    </section>
  );
}
