"use client";

import { useMemo, useState } from "react";
import {
  compute12MonthOptions,
  computeQuarterOptions,
} from "@/lib/metrics/dateRangeUtils";
import type { PeriodKey } from "@/types/domain";

interface PeriodDialogSidebarProps {
  onSelectPreset: (key: PeriodKey) => void;
  onSelectRange: (s: Date, e: Date) => void;
}

export function PeriodDialogSidebar({
  onSelectPreset,
  onSelectRange,
}: PeriodDialogSidebarProps) {
  const now = useMemo(() => new Date(), []);
  const currentYear = now.getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const quarters = useMemo(
    () => computeQuarterOptions(selectedYear, now),
    [selectedYear, now]
  );

  const months = useMemo(
    () => compute12MonthOptions(selectedYear, now),
    [selectedYear, now]
  );

  const currentQuarterStart = useMemo(() => {
    const qM = Math.floor(now.getMonth() / 3) * 3;
    return new Date(currentYear, qM, 1);
  }, [now, currentYear]);

  return (
    <div className="space-y-4 md:border-r md:border-border/60 md:pr-4">
      {/* 1. Atajos */}
      <div className="space-y-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Atajos
        </p>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onSelectPreset("all")}
            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <span>Histórico</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectPreset("this_year")}
            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <span>Este año</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectRange(currentQuarterStart, now)}
            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <span>Este trimestre</span>
          </button>

          {/* Row: 7d - 30d - 90d */}
          <div className="grid grid-cols-3 gap-1 pt-1">
            <button
              type="button"
              onClick={() => onSelectPreset("7d")}
              className="h-7 rounded-md border border-border/80 bg-muted/40 hover:bg-muted text-center text-xs font-mono font-semibold text-foreground transition-colors"
            >
              7d
            </button>
            <button
              type="button"
              onClick={() => onSelectPreset("30d")}
              className="h-7 rounded-md border border-border/80 bg-muted/40 hover:bg-muted text-center text-xs font-mono font-semibold text-foreground transition-colors"
            >
              30d
            </button>
            <button
              type="button"
              onClick={() => onSelectPreset("90d")}
              className="h-7 rounded-md border border-border/80 bg-muted/40 hover:bg-muted text-center text-xs font-mono font-semibold text-foreground transition-colors"
            >
              90d
            </button>
          </div>

          {/* Row: 1T 2T 3T 4T */}
          <div className="grid grid-cols-4 gap-1 pt-1">
            {quarters.map((q) => (
              <button
                key={q.label}
                type="button"
                disabled={q.isFuture}
                onClick={() => onSelectRange(q.s, q.e)}
                className={`h-7 rounded-md border border-border/80 text-center text-xs font-mono font-semibold transition-colors ${
                  q.isFuture
                    ? "opacity-30 cursor-not-allowed bg-muted/20 text-muted-foreground border-transparent"
                    : q.isCurrent
                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
                    : "bg-muted/40 hover:bg-muted text-foreground"
                }`}
                title={`${q.label} (${q.dateText})`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Meses */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Meses
          </p>
          <div className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
            <button
              type="button"
              onClick={() => setSelectedYear((y) => y - 1)}
              className="h-5 w-5 rounded hover:bg-muted flex items-center justify-center text-foreground font-bold"
              title="Año anterior"
            >
              ‹
            </button>
            <span className="font-semibold text-foreground">{selectedYear}</span>
            <button
              type="button"
              onClick={() => setSelectedYear((y) => y + 1)}
              disabled={selectedYear >= currentYear}
              className="h-5 w-5 rounded hover:bg-muted flex items-center justify-center text-foreground font-bold disabled:opacity-30 disabled:cursor-not-allowed"
              title="Año siguiente"
            >
              ›
            </button>
          </div>
        </div>

        {/* 12 Months: 4 cols x 3 rows */}
        <div className="grid grid-cols-4 gap-1">
          {months.map((m) => (
            <button
              key={m.label}
              type="button"
              disabled={m.isFuture}
              onClick={() => onSelectRange(m.s, m.e)}
              className={`h-7 rounded-md text-xs font-medium transition-colors ${
                m.isFuture
                  ? "opacity-30 cursor-not-allowed text-muted-foreground"
                  : m.isCurrent
                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-semibold hover:bg-amber-500/25"
                  : "text-foreground hover:bg-muted border border-transparent hover:border-border/60"
              }`}
              title={m.fullName}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
