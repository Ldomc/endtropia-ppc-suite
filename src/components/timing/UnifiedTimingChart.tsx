"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { formatEur } from "@/lib/format";
import {
  SHORT_DAY_NAMES,
  TIMING_BANDS,
  type TimingAnalyticsSummary,
} from "@/lib/metrics/timingInsights";

interface UnifiedTimingChartProps {
  summary: TimingAnalyticsSummary;
}

export function UnifiedTimingChart({ summary }: UnifiedTimingChartProps) {
  const {
    matrix,
    revenueMatrix,
    hourTotals,
    dayTotals,
    maxHourOrders,
    maxDayOrders,
    topHours,
    peakCellOrders,
  } = summary;

  const [hoveredCell, setHoveredCell] = useState<{
    day: string;
    hour: number;
    orders: number;
    revenue: number;
  } | null>(null);

  const getHeatStyle = (orders: number) => {
    if (!orders || peakCellOrders === 0) {
      return {
        backgroundColor: "rgba(100, 116, 139, 0.08)",
        color: "transparent",
      };
    }
    const ratio = Math.min(1, orders / peakCellOrders);
    const alpha = (0.14 + 0.8 * ratio).toFixed(2);
    return {
      backgroundColor: `rgba(5, 150, 105, ${alpha})`,
      color: ratio > 0.55 ? "#ffffff" : "inherit",
    };
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="min-w-[720px]">
          <div className="grid grid-cols-[76px_repeat(24,minmax(0,1fr))_110px] gap-1 items-end">
            {/* Row 1: Top 24h Hourly Bars */}
            <div />
            {hourTotals.map((orders, h) => {
              const isPeakHour = topHours.includes(h);
              const heightPct = maxHourOrders > 0 ? (orders / maxHourOrders) * 100 : 0;
              return (
                <div
                  key={`bar-${h}`}
                  className="h-16 flex items-end justify-center group relative cursor-pointer"
                  title={`${h}:00h · ${orders} pedidos acumulados`}
                >
                  <div
                    style={{ height: `${Math.max(orders > 0 ? 8 : 2, heightPct)}%` }}
                    className={`w-full rounded-t-sm transition-all duration-200 border ${
                      isPeakHour
                        ? "bg-indigo-600 dark:bg-indigo-500 border-indigo-600 dark:border-indigo-500 shadow-xs group-hover:bg-indigo-700"
                        : "bg-indigo-500/20 dark:bg-indigo-500/15 border-indigo-500/30 group-hover:bg-indigo-500/35"
                    }`}
                  />
                </div>
              );
            })}
            <div />

            {/* Row 2: Band Header Badges */}
            <div />
            {TIMING_BANDS.map((b) => (
              <div
                key={b.name}
                style={{ gridColumn: `span ${b.endHour - b.startHour}` }}
                className="truncate rounded-md bg-muted/60 dark:bg-muted/40 py-1 text-center text-[11px] font-medium text-muted-foreground"
                title={`${b.name} (${b.label})`}
              >
                {b.name}
              </div>
            ))}
            <div className="pl-2 text-xs font-semibold text-muted-foreground">Total</div>

            {/* Row 3: Hour Tick Labels */}
            <div />
            {Array.from({ length: 24 }, (_, h) => (
              <div
                key={`lbl-${h}`}
                className="text-center font-mono text-[10px] text-muted-foreground"
              >
                {h % 3 === 0 ? `${h}h` : ""}
              </div>
            ))}
            <div />

            {/* Rows 4-10: 7 Day Rows x 24 Hours */}
            {SHORT_DAY_NAMES.map((dayName, dIdx) => (
              <div key={dayName} className="contents">
                <div className="flex items-center text-xs font-semibold text-foreground">
                  {dayName}
                </div>

                {Array.from({ length: 24 }, (_, hIdx) => {
                  const orders = matrix[dIdx]?.[hIdx] ?? 0;
                  const rev = revenueMatrix[dIdx]?.[hIdx] ?? 0;
                  const isHovered =
                    hoveredCell?.day === dayName && hoveredCell.hour === hIdx;

                  return (
                    <div
                      key={`cell-${dIdx}-${hIdx}`}
                      onMouseEnter={() =>
                        setHoveredCell({
                          day: dayName,
                          hour: hIdx,
                          orders,
                          revenue: rev,
                        })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                      style={getHeatStyle(orders)}
                      className={`h-7.5 rounded-md flex items-center justify-center font-mono text-xs font-semibold tabular-nums cursor-pointer transition-all duration-150 ${
                        isHovered ? "ring-2 ring-indigo-500 scale-105 z-10" : ""
                      }`}
                      title={`${dayName} ${hIdx}:00h · ${orders} pedidos · ${formatEur(rev)}`}
                    >
                      {orders > 0 ? orders : ""}
                    </div>
                  );
                })}

                {/* Day Total Bar & Value */}
                <div className="flex items-center gap-1.5 pl-2 font-mono text-xs font-bold text-foreground">
                  <div
                    style={{
                      width: `${Math.max(2, maxDayOrders > 0 ? ((dayTotals[dIdx] ?? 0) / maxDayOrders) * 60 : 0)}px`,
                    }}
                    className="h-4 rounded-sm bg-indigo-600 dark:bg-indigo-500"
                  />
                  <span className="tabular-nums">{dayTotals[dIdx] ?? 0}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer info & Hover details */}
        <div className="mt-3 flex flex-wrap items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
          <p className="note text-[11px] text-muted-foreground">
            Arriba: pedidos por hora (en índigo, las 4 horas punta). Derecha: pedidos por día. Centro: cruce día-hora.
          </p>

          <div className="font-mono text-xs">
            {hoveredCell ? (
              <span className="text-foreground">
                <strong>{hoveredCell.day} a las {hoveredCell.hour}:00h:</strong>{" "}
                {hoveredCell.orders} pedidos cobrados ({formatEur(hoveredCell.revenue)})
              </span>
            ) : (
              <span className="flex items-center gap-1 text-muted-foreground">
                <Info className="h-3 w-3" />
                <span>Pasa el cursor sobre una celda para ver detalle</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
