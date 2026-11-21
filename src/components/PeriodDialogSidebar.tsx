"use client";

import { useMemo, useState } from "react";
import {
  compute12MonthOptions,
  computeQuarterOptions,
} from "@/lib/metrics/dateRangeUtils";
import type { PeriodKey } from "@/types/domain";

interface PeriodDialogSidebarProps {
  selectedStart?: Date | null;
  selectedEnd?: Date | null;
  activePeriod?: PeriodKey;
  onSelectPreset: (key: PeriodKey) => void;
  onSelectRange: (s: Date, e: Date) => void;
}

function isSameDay(a?: Date | null, b?: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function PeriodDialogSidebar({
  selectedStart,
  selectedEnd,
  activePeriod,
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

  const isCurrentQuarterSelected = useMemo(
    () =>
      Boolean(
        selectedStart &&
          selectedEnd &&
          isSameDay(selectedStart, currentQuarterStart) &&
          isSameDay(selectedEnd, now)
      ),
    [selectedStart, selectedEnd, currentQuarterStart, now]
  );

  return (
    <div className="w-full md:w-60 shrink-0 p-4 border-b md:border-b-0 md:border-r border-border/70 space-y-4 bg-muted/15 flex flex-col justify-between overflow-y-auto">
      {/* 1. Atajos Principales */}
      <div className="space-y-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Atajos
        </p>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onSelectPreset("this_month")}
            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
              activePeriod === "this_month"
                ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800"
                : "text-foreground hover:bg-muted"
            }`}
          >
            <span>Este mes</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectPreset("last_month")}
            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
              activePeriod === "last_month"
                ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800"
                : "text-foreground hover:bg-muted"
            }`}
          >
            <span>Mes anterior</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectRange(currentQuarterStart, now)}
            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
              isCurrentQuarterSelected
                ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800"
                : "text-foreground hover:bg-muted"
            }`}
          >
            <span>Este trimestre</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectPreset("this_year")}
            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
              activePeriod === "this_year"
                ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800"
                : "text-foreground hover:bg-muted"
            }`}
          >
            <span>Este año</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectPreset("all")}
            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
              activePeriod === "all"
                ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800"
                : "text-foreground hover:bg-muted"
            }`}
          >
            <span>Histórico</span>
          </button>

          {/* Row: 7d - 30d - 90d */}
          <div className="grid grid-cols-3 gap-1 pt-1">
            <button
              type="button"
              onClick={() => onSelectPreset("7d")}
              className={`h-7 rounded-md border text-center text-xs font-mono font-semibold transition-colors ${
                activePeriod === "7d"
                  ? "bg-indigo-600 text-white font-bold border-indigo-600 shadow-2xs"
                  : "border-border/80 bg-background hover:bg-muted text-foreground"
              }`}
            >
              7d
            </button>
            <button
              type="button"
              onClick={() => onSelectPreset("30d")}
              className={`h-7 rounded-md border text-center text-xs font-mono font-semibold transition-colors ${
                activePeriod === "30d"
                  ? "bg-indigo-600 text-white font-bold border-indigo-600 shadow-2xs"
                  : "border-border/80 bg-background hover:bg-muted text-foreground"
              }`}
            >
              30d
            </button>
            <button
              type="button"
              onClick={() => onSelectPreset("90d")}
              className={`h-7 rounded-md border text-center text-xs font-mono font-semibold transition-colors ${
                activePeriod === "90d"
                  ? "bg-indigo-600 text-white font-bold border-indigo-600 shadow-2xs"
                  : "border-border/80 bg-background hover:bg-muted text-foreground"
              }`}
            >
              90d
            </button>
          </div>

          {/* Row: 1T 2T 3T 4T */}
          <div className="grid grid-cols-4 gap-1 pt-1">
            {quarters.map((q) => {
              const isSelected = Boolean(
                selectedStart &&
                  selectedEnd &&
                  isSameDay(selectedStart, q.s) &&
                  isSameDay(selectedEnd, q.e)
              );

              let qClass =
                "relative h-7 rounded-md border text-center text-xs font-mono font-semibold transition-colors ";
              if (q.isFuture) {
                qClass +=
                  "opacity-30 cursor-not-allowed bg-muted/20 text-muted-foreground border-transparent";
              } else if (isSelected) {
                qClass +=
                  "bg-indigo-600 text-white font-bold border-indigo-600 shadow-2xs";
              } else {
                qClass +=
                  "border-border/80 bg-background hover:bg-muted text-foreground";
              }

              return (
                <button
                  key={q.label}
                  type="button"
                  disabled={q.isFuture}
                  onClick={() => onSelectRange(q.s, q.e)}
                  className={qClass}
                  title={`${q.label} (${q.dateText})${q.isCurrent ? " · Trimestre actual" : ""}`}
                >
                  <span>{q.label}</span>
                  {q.isCurrent && !isSelected ? (
                    <span
                      className="absolute top-1 right-1 h-1 w-1 rounded-full bg-amber-500"
                      title="Trimestre actual"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Meses */}
      <div className="space-y-1.5 pt-1">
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
          {months.map((m) => {
            const isSelected = Boolean(
              selectedStart &&
                selectedEnd &&
                isSameDay(selectedStart, m.s) &&
                isSameDay(selectedEnd, m.e)
            );

            let mClass =
              "relative h-7 rounded-md text-xs font-medium transition-colors flex items-center justify-center ";
            if (m.isFuture) {
              mClass +=
                "opacity-30 cursor-not-allowed text-muted-foreground border border-transparent";
            } else if (isSelected) {
              mClass +=
                "bg-indigo-600 text-white font-bold border border-indigo-600 shadow-2xs";
            } else {
              mClass +=
                "text-foreground hover:bg-muted border border-border/50 bg-background";
            }

            return (
              <button
                key={m.label}
                type="button"
                disabled={m.isFuture}
                onClick={() => onSelectRange(m.s, m.e)}
                className={mClass}
                title={`${m.fullName}${m.isCurrent ? " · Mes actual" : ""}`}
              >
                <span>{m.label}</span>
                {m.isCurrent && !isSelected ? (
                  <span
                    className="absolute top-1 right-1 h-1 w-1 rounded-full bg-amber-500"
                    title="Mes actual"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
