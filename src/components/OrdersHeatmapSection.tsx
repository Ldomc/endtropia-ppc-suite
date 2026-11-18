"use client";

import { useMemo, useState } from "react";
import { Clock, Flame, Info } from "lucide-react";
import { formatEur } from "@/lib/format";
import {
  formatDayOfWeek,
  getHeatmapIntensity,
  SPANISH_DAYS,
} from "@/lib/metrics/advancedAnalytics";
import type { HeatmapCell } from "@/types/domain";

interface OrdersHeatmapSectionProps {
  heatmap: HeatmapCell[];
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function OrdersHeatmapSection({ heatmap }: OrdersHeatmapSectionProps) {
  const [hoveredCell, setHoveredCell] = useState<{
    day: number;
    hour: number;
    cell?: HeatmapCell;
  } | null>(null);

  const { cellMap, maxPaidOrders, peakInfo } = useMemo(() => {
    const map = new Map<string, HeatmapCell>();
    let maxOrders = 0;
    let peakCell: HeatmapCell | null = null;

    for (const cell of heatmap) {
      map.set(`${cell.dayOfWeek}-${cell.hourOfDay}`, cell);
      if (cell.paidOrders > maxOrders) {
        maxOrders = cell.paidOrders;
        peakCell = cell;
      }
    }

    return {
      cellMap: map,
      maxPaidOrders: maxOrders,
      peakInfo: peakCell
        ? {
            day: formatDayOfWeek(peakCell.dayOfWeek),
            hour: `${String(peakCell.hourOfDay).padStart(2, "0")}:00h`,
            orders: peakCell.paidOrders,
            revenue: peakCell.paidRevenue,
          }
        : null,
    };
  }, [heatmap]);

  return (
    <div className="space-y-3">
      {/* Header with quick summary stats */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="text-muted-foreground flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-indigo-500" />
          <span>Concentración de pedidos cobrados por día de la semana y hora</span>
        </p>
        {peakInfo ? (
          <div className="flex items-center gap-1.5 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-600 dark:text-amber-400">
            <Flame className="h-3 w-3 text-amber-500" />
            <span>
              Pico máximo: <strong>{peakInfo.day} a las {peakInfo.hour}</strong> ({peakInfo.orders} pedidos · {formatEur(peakInfo.revenue, true)})
            </span>
          </div>
        ) : null}
      </div>

      {/* Heatmap interactive matrix */}
      <div className="overflow-x-auto rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="min-w-[680px]">
          {/* Hour labels header */}
          <div className="grid grid-cols-[80px_repeat(24,1fr)] gap-1 pb-1.5 text-center text-[10px] font-mono text-muted-foreground">
            <div className="text-left font-medium">Día / Hora</div>
            {HOURS.map((h) => (
              <div key={h} className="truncate">
                {h % 3 === 0 ? `${h}h` : "·"}
              </div>
            ))}
          </div>

          {/* Day rows */}
          <div className="space-y-1">
            {SPANISH_DAYS.map((dayName, dayIndex) => {
              const dayOfWeek = dayIndex + 1; // 1 = Lunes, 7 = Domingo

              return (
                <div
                  key={dayName}
                  className="grid grid-cols-[80px_repeat(24,1fr)] items-center gap-1"
                >
                  <div className="truncate text-xs font-medium text-foreground">
                    {dayName}
                  </div>

                  {HOURS.map((hour) => {
                    const cell = cellMap.get(`${dayOfWeek}-${hour}`);
                    const paid = cell?.paidOrders ?? 0;
                    const intensity = getHeatmapIntensity(paid, maxPaidOrders);

                    // Dynamic emerald shading based on intensity
                    let bgClass = "bg-muted/40 hover:bg-muted";
                    if (intensity > 75) {
                      bgClass = "bg-emerald-600 dark:bg-emerald-500 text-white";
                    } else if (intensity > 50) {
                      bgClass = "bg-emerald-500/80 dark:bg-emerald-600/80 text-white";
                    } else if (intensity > 25) {
                      bgClass = "bg-emerald-500/50 dark:bg-emerald-500/40";
                    } else if (intensity > 0) {
                      bgClass = "bg-emerald-500/20 dark:bg-emerald-500/20";
                    }

                    return (
                      <button
                        type="button"
                        key={hour}
                        onMouseEnter={() =>
                          setHoveredCell({ day: dayOfWeek, hour, cell })
                        }
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`h-6 rounded-sm transition-all duration-150 relative flex items-center justify-center text-[10px] font-mono cursor-pointer border border-transparent hover:border-foreground/30 hover:scale-105 ${bgClass}`}
                        title={`${dayName} ${hour}:00h - ${paid} pedidos cobrados`}
                      >
                        {paid > 0 ? (
                          <span className="font-semibold">{paid}</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Scale Legend */}
          <div className="mt-3.5 flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider">Densidad:</span>
              <div className="flex items-center gap-1">
                <span className="h-3 w-4 rounded-xs bg-muted/60" />
                <span className="text-[10px]">0</span>
                <span className="h-3 w-4 rounded-xs bg-emerald-500/20" />
                <span className="h-3 w-4 rounded-xs bg-emerald-500/50" />
                <span className="h-3 w-4 rounded-xs bg-emerald-500/80" />
                <span className="h-3 w-4 rounded-xs bg-emerald-600" />
                <span className="text-[10px]">Pico</span>
              </div>
            </div>

            {/* Hover tooltip / info banner */}
            <div className="font-mono text-xs">
              {hoveredCell ? (
                <span className="text-foreground">
                  <strong>{formatDayOfWeek(hoveredCell.day)} a las {String(hoveredCell.hour).padStart(2, "0")}:00h:</strong>{" "}
                  {hoveredCell.cell?.paidOrders ?? 0} cobrados ({formatEur(hoveredCell.cell?.paidRevenue ?? 0, true)}) de {hoveredCell.cell?.totalOrders ?? 0} intentos
                </span>
              ) : (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Info className="h-3 w-3" />
                  <span>Pasa el cursor sobre una celda para ver desglose</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}