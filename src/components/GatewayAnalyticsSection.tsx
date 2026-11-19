"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  CreditCard,
  DollarSign,
  LayoutGrid,
  Sliders,
  Table as TableIcon,
} from "lucide-react";
import { GatewayCardGrid } from "@/components/GatewayCardGrid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatEur } from "@/lib/format";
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

  const totalEstimatedFees = gateways.reduce(
    (sum, g) => sum + g.estimatedFeesEur,
    0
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

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View mode toggle */}
          <div className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5">
            <Button
              type="button"
              variant={viewMode === "cards" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("cards")}
              className={`h-7 px-2.5 text-xs gap-1.5 ${
                viewMode === "cards" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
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
                viewMode === "table" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
              }`}
            >
              <TableIcon className="h-3 w-3" />
              <span>Tabla</span>
            </Button>
          </div>

          <Badge
            variant="outline"
            className="gap-1 font-mono text-xs tabular-nums text-foreground border-border"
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
      ) : viewMode === "cards" ? (
        <GatewayCardGrid gateways={gateways} />
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="gateway-analytics-heading"
          className="table-scroll max-h-[380px] rounded-lg border border-border bg-card"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-xs">
            <caption className="sr-only">
              Rendimiento por pasarela de pago: aprobación, rechazo, volumen y comisiones
            </caption>
            <thead className="sticky top-0 z-10 bg-muted/90 backdrop-blur-sm text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="border-b border-border px-3.5 py-2.5">
                  Pasarela
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  Aceptados
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  Pendientes
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  Cancel./Fallidos
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  Cobrado
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  Atrapado
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  Comisión est.
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {gateways.map((gw) => (
                <tr key={gw.key} className="transition-colors hover:bg-muted/40">
                  <th scope="row" className="whitespace-nowrap px-3.5 py-3 font-medium text-foreground">
                    <div className="flex flex-col">
                      <span className="font-semibold">{gw.label}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {gw.totalAttempts} transacciones
                      </span>
                    </div>
                  </th>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      {gw.approvalRatePct.toFixed(1)}%
                    </span>
                    <span className="ml-1 text-[11px] text-muted-foreground">({gw.paidOrders})</span>
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-medium">
                      {gw.pendingRatePct.toFixed(1)}%
                    </span>
                    <span className="ml-1 text-[11px] text-muted-foreground">({gw.pendingOrders})</span>
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                      {gw.rejectionRatePct.toFixed(1)}%
                    </span>
                    <span className="ml-1 text-[11px] text-muted-foreground">({gw.failedOrders})</span>
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums font-semibold text-foreground">
                    {formatEur(gw.paidRevenue, true)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums font-medium text-amber-600 dark:text-amber-300">
                    {formatEur(gw.trappedRevenue, true)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-muted-foreground">
                    {formatEur(gw.estimatedFeesEur)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
