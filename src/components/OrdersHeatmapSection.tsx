"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Clock, Flame, Info } from "lucide-react";
import { OrdersDailyCalendar } from "@/components/OrdersDailyCalendar";
import { Button } from "@/components/ui/button";
import { formatEur } from "@/lib/format";
import {
  formatDayOfWeek,
  getHeatmapIntensity,
  SPANISH_DAYS,
} from "@/lib/metrics/advancedAnalytics";
import type { DailyMetricRow, HeatmapCell } from "@/types/domain";

interface OrdersHeatmapSectionProps {
  heatmap: HeatmapCell[];
  daily?: DailyMetricRow[];
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const SHORT_DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;

export function OrdersHeatmapSection({
  heatmap,
  daily = [],
}: OrdersHeatmapSectionProps) {
  const [viewMode, setViewMode] = useState<"daily" | "hourly">("hourly");
  const [hoveredCell, setHoveredCell] = useState<{
    label: string;
    paidOrders: number;
    totalOrders: number;
    revenue: number;
  } | null>(null);

  const { cellMap, maxHourlyOrders, hourlyPeak } = useMemo(() => {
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
      maxHourlyOrders: maxOrders,
      hourlyPeak: peakCell
        ? {
            label: `${formatDayOfWeek(peakCell.dayOfWeek)} a las ${String(peakCell.hourOfDay).padStart(2, "0")}:00h`,
            orders: peakCell.paidOrders,
            revenue: peakCell.paidRevenue,
          }
        : null,
    };
  }, [heatmap]);

  const { maxDailyOrders, dailyPeak } = useMemo(() => {
    let maxOrders = 0;
    let peakDay: DailyMetricRow | null = null;
    for (const d of daily) {
      if (d.paidOrders > maxOrders) {
        maxOrders = d.paidOrders;
        peakDay = d;
      }
    }
    return {
      maxDailyOrders: maxOrders,
      dailyPeak: peakDay
        ? {
            label: `${SHORT_DAYS[peakDay.dayOfWeek - 1] ?? "Día"} ${peakDay.date}`,
            orders: peakDay.paidOrders,
            revenue: peakDay.paidRevenue,
          }
        : null,
    };
  }, [daily]);

  const activePeak = viewMode === "daily" ? dailyPeak : hourlyPeak;

  return (
    <div className="space-y-3">
      {/* View Toggle & Peak Badge Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5">
          <Button
            type="button"
            variant={viewMode === "hourly" ? "default" : "ghost"}
            size="sm"
            onClick={() => {
              setViewMode("hourly");
              setHoveredCell(null);
            }}
            className={`h-7 px-2.5 text-xs gap-1.5 ${
              viewMode === "hourly"
                ? "bg-background text-foreground shadow-xs font-medium"
                : "text-muted-foreground"
            }`}
          >
            <Clock className="h-3 w-3" />
            <span>Patrón Horario (24h)</span>
          </Button>

          <Button
            type="button"
            variant={viewMode === "daily" ? "default" : "ghost"}
            size="sm"
            onClick={() => {
              setViewMode("daily");
              setHoveredCell(null);
            }}
            className={`h-7 px-2.5 text-xs gap-1.5 ${
              viewMode === "daily"
                ? "bg-background text-foreground shadow-xs font-medium"
                : "text-muted-foreground"
            }`}
          >
            <CalendarDays className="h-3 w-3" />
            <span>Calendario Diario ({daily.length > 0 ? `${daily.length}d` : "30d"})</span>
          </Button>
        </div>

        {activePeak ? (
          <div className="flex items-center gap-1.5 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-600 dark:text-amber-400">
            <Flame className="h-3 w-3 text-amber-500" />
            <span>
              Pico máximo: <strong>{activePeak.label}</strong> ({activePeak.orders} pedidos · {formatEur(activePeak.revenue, true)})
            </span>
          </div>
        ) : null}
      </div>

      {viewMode === "daily" ? (
        <OrdersDailyCalendar daily={daily} maxDailyOrders={maxDailyOrders} />
      ) : (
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
                const dayOfWeek = dayIndex + 1;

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
                      const intensity = getHeatmapIntensity(paid, maxHourlyOrders);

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
                            setHoveredCell({
                              label: `${dayName} a las ${String(hour).padStart(2, "0")}:00h`,
                              paidOrders: cell?.paidOrders ?? 0,
                              totalOrders: cell?.totalOrders ?? 0,
                              revenue: cell?.paidRevenue ?? 0,
                            })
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

            {/* Scale Legend & Hover details */}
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

              <div className="font-mono text-xs">
                {hoveredCell ? (
                  <span className="text-foreground">
                    <strong>{hoveredCell.label}:</strong> {hoveredCell.paidOrders} cobrados ({formatEur(hoveredCell.revenue, true)}) de {hoveredCell.totalOrders} intentos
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
      )}
    </div>
  );
}