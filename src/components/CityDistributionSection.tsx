"use client";

import { MapPin, Navigation } from "lucide-react";
import { formatEur } from "@/lib/format";
import type { CityMetricRow } from "@/types/domain";

interface CityDistributionSectionProps {
  cities: CityMetricRow[];
}

export function CityDistributionSection({ cities }: CityDistributionSectionProps) {
  if (cities.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
        <MapPin className="mx-auto mb-2 h-6 w-6 text-muted-foreground/60" />
        <p>Sin datos geográficos de ciudades para el periodo seleccionado.</p>
        <p className="mt-1 text-[11px]">
          Las ciudades se capturan automáticamente de la dirección de envío del pedido.
        </p>
      </div>
    );
  }

  const maxRevenue = Math.max(...cities.map((c) => c.paidRevenue), 1);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <Navigation className="h-3.5 w-3.5 text-sky-500" />
          <span>Top ciudades compradoras clasificadas por facturación cobrada</span>
        </p>
        <span className="font-mono text-[11px]">
          {cities.length} {cities.length === 1 ? "ciudad registrada" : "ciudades principales"}
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((cityRow, index) => {
          const share = cityRow.sharePct ?? 0;
          const relativeWidth = Math.min(
            100,
            Math.max(5, (cityRow.paidRevenue / maxRevenue) * 100)
          );

          return (
            <div
              key={`${cityRow.city}-${index}`}
              className="relative overflow-hidden rounded-xl border border-border/80 bg-card p-3.5 transition-all duration-200 hover:border-border hover:shadow-sm"
            >
              {/* Header: Position badge + City + Share % */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 truncate">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-[10px] font-bold text-muted-foreground">
                    #{index + 1}
                  </span>
                  <span className="truncate text-xs font-semibold text-foreground">
                    {cityRow.city}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {share > 0 ? `${share}% cuota` : "—"}
                </span>
              </div>

              {/* Progress bar of relative revenue */}
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted/70">
                <div
                  style={{ width: `${relativeWidth}%` }}
                  className="h-full rounded-full bg-sky-500 transition-all duration-500"
                />
              </div>

              {/* Stats Footer: Revenue, Orders, AOV */}
              <div className="mt-3 flex items-center justify-between text-[11px] font-mono tabular-nums">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                    Cobrado
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatEur(cityRow.paidRevenue, true)}
                  </span>
                </div>

                <div className="text-center">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                    Pedidos
                  </span>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">{cityRow.paidOrders}</strong> / {cityRow.totalOrders}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
                    Ticket Medio
                  </span>
                  <span className="font-medium text-foreground">
                    {formatEur(cityRow.aov)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}