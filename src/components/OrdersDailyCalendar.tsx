"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { formatEur } from "@/lib/format";
import { getHeatmapIntensity } from "@/lib/metrics/advancedAnalytics";
import type { DailyMetricRow } from "@/types/domain";

interface OrdersDailyCalendarProps {
  daily: DailyMetricRow[];
  maxDailyOrders: number;
}

const SHORT_DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;

export function OrdersDailyCalendar({
  daily,
  maxDailyOrders,
}: OrdersDailyCalendarProps) {
  const [hoveredDay, setHoveredDay] = useState<DailyMetricRow | null>(null);

  if (daily.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
        Sin pedidos registrados en los días de este periodo.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs space-y-3">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground border-b border-border/60 pb-2">
        <span>Evolución diaria y concentración de ventas en el periodo seleccionado</span>
        <span className="font-mono">{daily.length} días con registro</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {daily.map((day) => {
          const intensity = getHeatmapIntensity(day.paidOrders, maxDailyOrders);
          const dayName = SHORT_DAYS[day.dayOfWeek - 1] ?? "";
          const isHovered = hoveredDay?.date === day.date;

          let cardBg = "border-border/70 bg-card hover:border-foreground/30";
          if (intensity > 75) {
            cardBg = "border-emerald-500/60 bg-emerald-500/15 text-emerald-950 dark:text-emerald-100";
          } else if (intensity > 40) {
            cardBg = "border-emerald-500/40 bg-emerald-500/10";
          } else if (intensity > 0) {
            cardBg = "border-emerald-500/25 bg-emerald-500/5";
          }

          return (
            <div
              key={day.date}
              onMouseEnter={() => setHoveredDay(day)}
              onMouseLeave={() => setHoveredDay(null)}
              className={`rounded-lg border p-2 text-xs transition-all duration-150 cursor-pointer ${cardBg} ${
                isHovered ? "ring-2 ring-indigo-500/40 scale-[1.02]" : ""
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                <span className="font-semibold">{dayName}</span>
                <span>{day.date.slice(5)}</span>
              </div>

              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                  {day.paidOrders} {day.paidOrders === 1 ? "ped." : "peds."}
                </span>
                {day.totalOrders > day.paidOrders ? (
                  <span className="text-[10px] font-mono text-muted-foreground">
                    /{day.totalOrders}
                  </span>
                ) : null}
              </div>

              <p className="mt-0.5 truncate font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatEur(day.paidRevenue, true)}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground font-mono">
        <div>
          {hoveredDay ? (
            <span className="text-foreground">
              <strong>{hoveredDay.date}:</strong> {hoveredDay.paidOrders} cobrados ({formatEur(hoveredDay.paidRevenue, true)}) de {hoveredDay.totalOrders} intentos
            </span>
          ) : (
            <span className="flex items-center gap-1 text-muted-foreground">
              <Info className="h-3 w-3" />
              <span>Pasa el cursor sobre un día para ver detalle</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}