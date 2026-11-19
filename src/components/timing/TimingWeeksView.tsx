"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { formatEur } from "@/lib/format";
import type { NaturalWeekStat } from "@/lib/metrics/timingInsights";

interface TimingWeeksViewProps {
  weeks: NaturalWeekStat[];
}

export function TimingWeeksView({ weeks }: TimingWeeksViewProps) {
  if (weeks.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
        Sin datos de semanas naturales en el rango seleccionado.
      </div>
    );
  }

  const maxAvg = Math.max(...weeks.map((w) => w.avgPerDay), 0.1);

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <h3 className="text-xs font-semibold text-foreground">
          Pedidos al día, por semana natural (lunes a domingo)
        </h3>
        <span className="font-mono text-[11px] text-muted-foreground">
          {weeks.length} {weeks.length === 1 ? "semana" : "semanas"}
        </span>
      </div>

      <div className="divide-y divide-border/60">
        {weeks.map((week, idx) => {
          const widthPct = Math.min(100, Math.max(3, (week.avgPerDay / maxAvg) * 100));

          return (
            <div
              key={`${week.startDate}-${week.endDate}-${idx}`}
              className="grid grid-cols-1 md:grid-cols-[140px_1fr_240px_100px] gap-2 md:gap-4 items-center py-3 first:pt-0 last:pb-0"
            >
              {/* Col 1: Label & partial tag */}
              <div>
                <b className="block text-xs font-semibold text-foreground">
                  {week.label}
                </b>
                {week.isPartial ? (
                  <span className="inline-block mt-0.5 rounded-sm bg-amber-500/10 px-1.5 py-0.2 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                    parcial · {week.days} {week.days === 1 ? "día" : "días"}
                  </span>
                ) : (
                  <span className="text-[11px] text-muted-foreground">
                    semana completa
                  </span>
                )}
              </div>

              {/* Col 2: Progress track */}
              <div className="h-5 w-full rounded-md bg-indigo-500/10 dark:bg-indigo-500/15 overflow-hidden">
                <div
                  style={{ width: `${widthPct}%` }}
                  className="h-full rounded-md bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
                />
              </div>

              {/* Col 3: Numbers (Avg/day, orders, revenue, ticket medio) */}
              <div className="font-mono text-xs text-foreground">
                <span className="text-sm font-bold">{week.avgPerDay.toFixed(1)}</span>
                <span className="text-muted-foreground">/día</span>{" "}
                <span className="text-[11px] text-muted-foreground">
                  · {week.orders} peds. · {formatEur(week.revenue, true)}
                </span>
                <div className="text-[10px] text-muted-foreground">
                  ticket medio {formatEur(week.ticketMedio)}
                </div>
              </div>

              {/* Col 4: Delta % vs prior week */}
              <div className="text-right font-mono text-xs font-semibold">
                {week.deltaPct === null ? (
                  <span className="text-muted-foreground">—</span>
                ) : week.deltaPct >= 0 ? (
                  <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="h-3 w-3" />
                    +{week.deltaPct.toFixed(1)}%
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 text-rose-600 dark:text-rose-400">
                    <TrendingDown className="h-3 w-3" />
                    {week.deltaPct.toFixed(1)}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
        La variación compara pedidos al día con la semana previa para neutralizar semanas incompletas.
      </div>
    </div>
  );
}
