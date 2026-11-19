"use client";

import { useState } from "react";
import { ChevronDown, GitBranch } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatEur } from "@/lib/format";
import type { PlatformAttributionRow } from "@/lib/metrics/orderMetrics";

interface PlatformAttributionTableProps {
  rows: PlatformAttributionRow[];
}

export function PlatformAttributionTable({ rows }: PlatformAttributionTableProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <GitBranch className="h-4 w-4" />
          </span>
          <div>
            <h2 id="platform-attribution-heading" className="text-sm font-semibold text-foreground">
              Cierre por Plataforma (First-Touch vs Last-Touch)
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Atribución de primer contacto comercial vs conversión final de compra
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[10px] uppercase font-mono text-muted-foreground">
            Solo pedidos cobrados
          </Badge>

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
        rows.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">
            Aún no hay pedidos cobrados en el periodo seleccionado.
          </p>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="platform-attribution-heading"
            className="table-scroll max-h-[380px] rounded-lg border border-border bg-card"
          >
            <table className="w-full border-separate border-spacing-0 text-left text-xs">
              <caption className="sr-only">
                Desglose de pedidos e ingresos por plataforma en primer y último contacto
              </caption>
              <thead className="sticky top-0 z-10 bg-muted/90 backdrop-blur-sm text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th scope="col" className="border-b border-border px-3.5 py-2.5">
                    Plataforma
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
                    Asistidas
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {rows.map((row) => (
                  <tr key={row.platform} className="transition-colors hover:bg-muted/30">
                    <th scope="row" className="px-3.5 py-3 font-semibold text-foreground">
                      {row.platform}
                    </th>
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
                    <td className="px-3.5 py-3 text-right font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-semibold">{row.assistedOrders}</span>
                        <span className="rounded bg-indigo-500/10 px-1 py-0.2 text-[10px] text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                          {row.assistedRatePct.toFixed(0)}%
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>{rows.length} canales comerciales analizados</span>
          <span className="text-[11px] text-indigo-500">Haz clic en &quot;Ver&quot; para desplegar tabla</span>
        </div>
      )}
    </section>
  );
}