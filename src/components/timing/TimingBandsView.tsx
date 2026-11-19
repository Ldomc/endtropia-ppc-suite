"use client";

import {
  SPANISH_DAY_NAMES,
  TIMING_BANDS,
  type TimingAnalyticsSummary,
} from "@/lib/metrics/timingInsights";

interface TimingBandsViewProps {
  summary: TimingAnalyticsSummary;
}

export function TimingBandsView({ summary }: TimingBandsViewProps) {
  const { bands, bandMatrix, maxBandCellOrders } = summary;

  const maxBandOrders = Math.max(...bands.map((b) => b.orders), 1);

  const getHeatStyle = (val: number) => {
    if (!val || maxBandCellOrders === 0) {
      return {
        backgroundColor: "rgba(100, 116, 139, 0.08)",
        color: "transparent",
      };
    }
    const ratio = Math.min(1, val / maxBandCellOrders);
    const alpha = (0.14 + 0.8 * ratio).toFixed(2);
    return {
      backgroundColor: `rgba(5, 150, 105, ${alpha})`,
      color: ratio > 0.55 ? "#ffffff" : "inherit",
    };
  };

  return (
    <div className="space-y-4">
      {/* 1. Band Progress Tracks */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-3">
        <h3 className="text-xs font-semibold text-foreground border-b border-border/60 pb-2">
          Pedidos por franja horaria
        </h3>

        <div className="divide-y divide-border/60">
          {bands.map((band) => {
            const widthPct = Math.min(100, Math.max(3, (band.orders / maxBandOrders) * 100));

            return (
              <div
                key={band.name}
                className="grid grid-cols-1 sm:grid-cols-[140px_1fr_200px_80px] gap-2 sm:gap-4 items-center py-2.5 first:pt-0 last:pb-0"
              >
                <div>
                  <b className="block text-xs font-semibold text-foreground">
                    {band.name}
                  </b>
                  <span className="text-[11px] text-muted-foreground font-mono">
                    {band.label}
                  </span>
                </div>

                <div className="h-5 w-full rounded-md bg-indigo-500/10 dark:bg-indigo-500/15 overflow-hidden">
                  <div
                    style={{ width: `${widthPct}%` }}
                    className="h-full rounded-md bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
                  />
                </div>

                <div className="font-mono text-xs text-foreground">
                  <span className="font-bold">{band.orders}</span> pedidos{" "}
                  <span className="text-[11px] text-muted-foreground">
                    · {band.perH.toFixed(1)} por hora
                  </span>
                </div>

                <div className="text-right font-mono text-xs font-bold text-foreground">
                  {band.pct.toFixed(1)}%
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. 7 Days x 5 Bands Matrix */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-3">
        <h3 className="text-xs font-semibold text-foreground">
          Qué franja funciona mejor cada día
        </h3>

        <div className="overflow-x-auto">
          <div className="min-w-[500px]">
            {/* Header row: Band labels */}
            <div className="grid grid-cols-[100px_repeat(5,1fr)] gap-1 pb-1.5 text-center text-xs font-medium text-muted-foreground">
              <div className="text-left font-mono text-[11px]">Día</div>
              {TIMING_BANDS.map((b) => (
                <div key={b.name} className="truncate">
                  {b.name}
                </div>
              ))}
            </div>

            {/* 7 Day Rows */}
            <div className="space-y-1">
              {SPANISH_DAY_NAMES.map((dayName, dIdx) => (
                <div
                  key={dayName}
                  className="grid grid-cols-[100px_repeat(5,1fr)] items-center gap-1"
                >
                  <div className="truncate text-xs font-medium text-foreground">
                    {dayName}
                  </div>

                  {TIMING_BANDS.map((b, bIdx) => {
                    const count = bandMatrix[dIdx]?.[bIdx] ?? 0;
                    return (
                      <div
                        key={`${dayName}-${b.name}`}
                        style={getHeatStyle(count)}
                        className="h-8 rounded-md flex items-center justify-center font-mono text-xs font-semibold tabular-nums cursor-pointer transition-all duration-150 hover:scale-[1.02]"
                        title={`${dayName} (${b.name}): ${count} pedidos`}
                      >
                        {count > 0 ? count : ""}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
          Los pedidos por hora de cada franja permiten comparar franjas con distinto número de horas.
        </div>
      </div>
    </div>
  );
}
