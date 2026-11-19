"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { formatEur } from "@/lib/format";
import {
  SHORT_DAY_NAMES,
  type TimingAnalyticsSummary,
} from "@/lib/metrics/timingInsights";

interface TimingPatternViewProps {
  summary: TimingAnalyticsSummary;
}

export function TimingPatternView({ summary }: TimingPatternViewProps) {
  const { matrix, revenueMatrix, peakCellOrders } = summary;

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
    <div className="overflow-x-auto rounded-xl border border-border bg-card p-3 shadow-xs">
      <div className="min-w-[680px]">
        {/* Header: hours */}
        <div className="grid grid-cols-[76px_repeat(24,minmax(0,1fr))] gap-1 pb-1.5 text-center font-mono text-[10px] text-muted-foreground">
          <div className="text-left font-medium">Día / Hora</div>
          {Array.from({ length: 24 }, (_, h) => (
            <div key={`h-${h}`} className="truncate">
              {h % 3 === 0 ? `${h}h` : "·"}
            </div>
          ))}
        </div>

        {/* 7 Days */}
        <div className="space-y-1">
          {SHORT_DAY_NAMES.map((dayName, dIdx) => (
            <div
              key={dayName}
              className="grid grid-cols-[76px_repeat(24,minmax(0,1fr))] items-center gap-1"
            >
              <div className="truncate text-xs font-semibold text-foreground">
                {dayName}
              </div>

              {Array.from({ length: 24 }, (_, hIdx) => {
                const orders = matrix[dIdx]?.[hIdx] ?? 0;
                const rev = revenueMatrix[dIdx]?.[hIdx] ?? 0;
                const isHovered =
                  hoveredCell?.day === dayName && hoveredCell.hour === hIdx;

                return (
                  <div
                    key={`pat-${dIdx}-${hIdx}`}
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
                    className={`h-7 rounded-sm flex items-center justify-center font-mono text-xs font-semibold tabular-nums cursor-pointer transition-all duration-150 ${
                      isHovered ? "ring-2 ring-indigo-500 scale-105 z-10" : ""
                    }`}
                    title={`${dayName} ${hIdx}:00h · ${orders} pedidos · ${formatEur(rev)}`}
                  >
                    {orders > 0 ? orders : ""}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Scale Legend & Hover details */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-wider font-mono">Densidad:</span>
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
                <strong>{hoveredCell.day} a las {hoveredCell.hour}:00h:</strong>{" "}
                {hoveredCell.orders} pedidos cobrados ({formatEur(hoveredCell.revenue)})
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
  );
}
