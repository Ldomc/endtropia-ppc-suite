"use client";

import React, { useState } from "react";
import { AlertCircle, ChevronDown, ChevronRight } from "lucide-react";
import { formatEur } from "@/lib/format";
import type { EnrichedAttributionRow } from "@/lib/metrics/orderMetrics";
import { AttributionDetailDrilldown } from "./AttributionDetailDrilldown";

interface AttributionDetailedTableProps {
  rows: EnrichedAttributionRow[];
  onSelectOrder?: (wooOrderId: number) => void;
}

export function AttributionDetailedTable({
  rows,
  onSelectOrder,
}: AttributionDetailedTableProps) {
  const [expandedPlatform, setExpandedPlatform] = useState<string | null>(null);

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Tabla detallada de atribución"
      className="table-scroll max-h-[440px] rounded-lg border border-border bg-card"
    >
      <table className="w-full border-separate border-spacing-0 text-left text-xs">
        <caption className="sr-only">
          Desglose completo de pedidos e ingresos por plataforma en primer y último contacto
        </caption>
        <thead className="sticky top-0 z-10 bg-muted/90 backdrop-blur-sm text-[11px] uppercase tracking-wider text-muted-foreground">
          <tr>
            <th scope="col" className="border-b border-border px-3.5 py-2.5">
              Canal / Plataforma
            </th>
            <th scope="col" className="border-b border-border px-3 py-2.5 text-center">
              Rol
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              First-Touch
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Ingresos First
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Last-Touch
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Ingresos Last
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Aportación Neta
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Asistidas
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {rows.map((row) => {
            const isLowData = row.role === "low_data";
            const isExpanded = expandedPlatform === row.platform;
            const hasDetails =
              (row.firstDetails && row.firstDetails.length > 0) ||
              (row.lastDetails && row.lastDetails.length > 0);

            return (
              <React.Fragment key={row.platform}>
                <tr
                  className={`transition-colors hover:bg-muted/30 ${
                    isLowData ? "opacity-60" : ""
                  }`}
                >
                  <th scope="row" className="px-3.5 py-3 font-semibold text-foreground">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {hasDetails ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPlatform(isExpanded ? null : row.platform)
                          }
                          className="inline-flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-left"
                          title={isExpanded ? "Cerrar sub-detalles" : "Ver sub-detalles"}
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          )}
                          <span>{row.platform}</span>
                        </button>
                      ) : (
                        <span>{row.platform}</span>
                      )}

                      {row.isFinancingSuspect ? (
                        <span
                          className="inline-flex items-center text-amber-500"
                          title="Posible retorno de pasarela/financiera"
                        >
                          <AlertCircle className="h-3 w-3" />
                        </span>
                      ) : null}
                    </div>
                  </th>

                  <td className="px-3 py-3 text-center">
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-medium border ${
                        row.role === "originator"
                          ? "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20"
                          : row.role === "closer"
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
                          : "bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      {row.roleLabel}
                    </span>
                  </td>

                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-foreground">
                    {row.firstTouchOrders}
                  </td>

                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-foreground">
                    {formatEur(row.firstTouchRevenue, true)}
                  </td>

                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-foreground">
                    {row.lastTouchOrders}
                  </td>

                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-foreground">
                    {formatEur(row.lastTouchRevenue, true)}
                  </td>

                  <td
                    className={`px-3.5 py-3 text-right font-mono tabular-nums ${
                      row.netRevenueDelta > 0
                        ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                        : row.netRevenueDelta < 0
                        ? "text-rose-600 dark:text-rose-400 font-semibold"
                        : "text-muted-foreground"
                    }`}
                  >
                    {row.netRevenueDelta > 0
                      ? `+${formatEur(row.netRevenueDelta, true)}`
                      : row.netRevenueDelta < 0
                      ? `−${formatEur(Math.abs(row.netRevenueDelta), true)}`
                      : "0 €"}
                  </td>

                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-semibold">{row.assistedOrders}</span>
                      <span className="rounded bg-indigo-500/10 px-1 py-0.2 text-[10px] text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                        {row.assistedRatePct.toFixed(0)}%
                      </span>
                    </span>
                  </td>
                </tr>

                {isExpanded ? (
                  <tr className="bg-muted/10">
                    <td colSpan={8} className="p-3">
                      <AttributionDetailDrilldown
                        firstDetails={row.firstDetails}
                        lastDetails={row.lastDetails}
                        platformName={row.platform}
                        onSelectOrder={onSelectOrder}
                      />
                    </td>
                  </tr>
                ) : null}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
