"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ChevronDown,
  CreditCard,
  Eye,
  EyeOff,
  LayoutGrid,
  Sliders,
  Table as TableIcon,
} from "lucide-react";
import { GatewayBentoOverview } from "@/components/gateway/GatewayBentoOverview";
import { GatewayKpiHeader } from "@/components/gateway/GatewayKpiHeader";
import { GatewayCardGrid } from "@/components/GatewayCardGrid";
import { GatewayTableView } from "@/components/GatewayTableView";
import { Button } from "@/components/ui/button";
import { formatEur } from "@/lib/format";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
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
  const [viewMode, setViewMode] = usePersistentState<"cards" | "table">(
    "et_gateways_view_mode",
    "cards"
  );
  const [isOpen, setIsOpen] = usePersistentState<boolean>(
    "et_section_gateways_open",
    true
  );
  const [showRecommendation, setShowRecommendation] =
    usePersistentState<boolean>("et_rec_gateway_visible", true);

  const report = useMemo(
    () => generateGatewayExecutiveReport(gateways),
    [gateways]
  );

  const {
    totalAttempts,
    totalPaidOrders,
    totalPendingOrders,
    totalFailedOrders,
    totalPaidRevenue,
    totalTrappedRevenue,
    totalEstimatedFees,
    globalApprovalPct,
  } = useMemo(() => {
    let att = 0;
    let ok = 0;
    let pe = 0;
    let fa = 0;
    let paid = 0;
    let trapped = 0;
    let fees = 0;
    for (const g of gateways) {
      att += g.totalAttempts;
      ok += g.paidOrders;
      pe += g.pendingOrders;
      fa += g.failedOrders;
      paid += g.paidRevenue;
      trapped += g.trappedRevenue;
      fees += g.estimatedFeesEur;
    }
    return {
      totalAttempts: att,
      totalPaidOrders: ok,
      totalPendingOrders: pe,
      totalFailedOrders: fa,
      totalPaidRevenue: paid,
      totalTrappedRevenue: trapped,
      totalEstimatedFees: fees,
      globalApprovalPct: att > 0 ? (ok / att) * 100 : 0,
    };
  }, [gateways]);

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
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View mode toggle (Resumen vs Detalle: solo iconos) */}
          <div className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5">
            <Button
              type="button"
              variant={viewMode === "cards" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("cards")}
              className={`h-7 w-7 p-0 ${
                viewMode === "cards"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Vista resumen (tarjetas)"
              aria-label="Vista resumen (tarjetas)"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </Button>

            <Button
              type="button"
              variant={viewMode === "table" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("table")}
              className={`h-7 w-7 p-0 ${
                viewMode === "table"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Vista detalle (tabla)"
              aria-label="Vista detalle (tabla)"
            >
              <TableIcon className="h-3.5 w-3.5" />
            </Button>
          </div>

          {storeSlug ? (
            <Link
              href={`/stores?store=${encodeURIComponent(storeSlug)}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/80 bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              title="Ajustar tasas acordadas por pasarela"
              aria-label="Ajustar tasas acordadas por pasarela"
            >
              <Sliders className="h-3.5 w-3.5 text-indigo-500" />
            </Link>
          ) : null}

          {/* Eye Toggle for Recommendation */}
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
          <div className="space-y-4">
            {/* 5 KPI Cards Header */}
            <GatewayKpiHeader
              totalAttempts={totalAttempts}
              totalPaidOrders={totalPaidOrders}
              totalPendingOrders={totalPendingOrders}
              totalFailedOrders={totalFailedOrders}
              totalPaidRevenue={totalPaidRevenue}
              totalTrappedRevenue={totalTrappedRevenue}
              totalEstimatedFees={totalEstimatedFees}
              globalApprovalPct={globalApprovalPct}
            />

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

            {/* View Mode Switching */}
            {viewMode === "cards" ? (
              <div className="space-y-4">
                <GatewayBentoOverview
                  gateways={gateways}
                  totalAttempts={totalAttempts}
                  totalPaidOrders={totalPaidOrders}
                  totalPendingOrders={totalPendingOrders}
                  totalFailedOrders={totalFailedOrders}
                  totalPaidRevenue={totalPaidRevenue}
                  totalTrappedRevenue={totalTrappedRevenue}
                />
                <GatewayCardGrid gateways={gateways} />
              </div>
            ) : (
              <GatewayTableView
                gateways={gateways}
                totalTrappedRevenue={totalTrappedRevenue}
              />
            )}
          </div>
        )
      ) : (
        <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>{gateways.length} pasarelas · {totalAttempts} intentos · Cobrado: {formatEur(totalPaidRevenue, true)}</span>
          <span className="text-[11px] text-indigo-500 font-medium">Haz clic en &quot;Ver&quot; para desplegar análisis</span>
        </div>
      )}
    </section>
  );
}
