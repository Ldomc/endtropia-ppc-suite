"use client";

import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface DateRangeCalendarProps {
  startDate: Date | null;
  endDate: Date | null;
  hoverDate: Date | null;
  viewDate: Date;
  onSelectDate: (date: Date) => void;
  onHoverDate: (date: Date | null) => void;
  onViewDateChange: (date: Date) => void;
  maxDate?: Date;
  minDate?: Date;
}

const DOW_LABELS = ["L", "M", "X", "J", "V", "S", "D"] as const;

const MONTH_NAMES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
] as const;

function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function DateRangeCalendar({
  startDate,
  endDate,
  hoverDate,
  viewDate,
  onSelectDate,
  onHoverDate,
  onViewDateChange,
  maxDate = new Date(),
  minDate = new Date(2024, 0, 1),
}: DateRangeCalendarProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const maxDay = useMemo(() => startOfDay(maxDate), [maxDate]);
  const minDay = useMemo(() => startOfDay(minDate), [minDate]);

  // Two visible months: month 1 is viewDate, month 2 is viewDate + 1 month
  const month1 = useMemo(
    () => new Date(viewDate.getFullYear(), viewDate.getMonth(), 1),
    [viewDate]
  );
  const month2 = useMemo(
    () => new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1),
    [viewDate]
  );

  const canGoPrev = month1 > minDay;
  const canGoNext = month2 <= maxDay;

  // Active range boundaries for visual rendering (taking hover into account)
  const [effectiveStart, effectiveEnd] = useMemo(() => {
    if (startDate && !endDate && hoverDate) {
      return hoverDate < startDate
        ? [hoverDate, startDate]
        : [startDate, hoverDate];
    }
    if (startDate && endDate) {
      return startDate <= endDate ? [startDate, endDate] : [endDate, startDate];
    }
    if (startDate && !endDate) {
      return [startDate, startDate];
    }
    return [null, null];
  }, [startDate, endDate, hoverDate]);

  function renderMonthGrid(monthBase: Date) {
    const year = monthBase.getFullYear();
    const month = monthBase.getMonth();
    const monthTitle = `${MONTH_NAMES[month] ?? ""} ${year}`;

    // Monday-first offset: 0 for Monday, 6 for Sunday
    const firstDayDow = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const blanks = Array.from({ length: firstDayDow }, (_, i) => i);
    const dayNumbers = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    return (
      <div className="flex-1">
        <h4 className="mb-2.5 text-center text-xs font-semibold capitalize text-foreground">
          {monthTitle}
        </h4>
        <div className="grid grid-cols-7 gap-y-1 text-center font-mono text-[11px]">
          {DOW_LABELS.map((dow) => (
            <span
              key={dow}
              className="py-1 text-[11px] font-medium text-muted-foreground"
            >
              {dow}
            </span>
          ))}

          {blanks.map((idx) => (
            <span key={`blank-${idx}`} className="h-8" />
          ))}

          {dayNumbers.map((num) => {
            const dt = new Date(year, month, num);
            const isToday = isSameDay(dt, today);
            const isStart = isSameDay(dt, effectiveStart);
            const isEnd = isSameDay(dt, effectiveEnd);
            const inRange =
              effectiveStart &&
              effectiveEnd &&
              dt >= effectiveStart &&
              dt <= effectiveEnd;

            const isSingleSelected =
              effectiveStart &&
              effectiveEnd &&
              isSameDay(effectiveStart, effectiveEnd);

            const isDisabled = dt > maxDay || dt < minDay;

            let cellClass =
              "relative flex h-8 items-center justify-center text-xs transition-colors ";

            if (isDisabled) {
              cellClass += "opacity-30 cursor-not-allowed text-muted-foreground";
            } else if (isSingleSelected && isStart) {
              cellClass +=
                "bg-indigo-600 text-white font-bold rounded-full shadow-xs";
            } else if (isStart) {
              cellClass +=
                "bg-indigo-600 text-white font-bold rounded-l-full shadow-xs";
            } else if (isEnd) {
              cellClass +=
                "bg-indigo-600 text-white font-bold rounded-r-full shadow-xs";
            } else if (inRange) {
              cellClass +=
                "bg-indigo-500/15 dark:bg-indigo-500/25 text-foreground rounded-none";
            } else {
              cellClass +=
                "text-foreground hover:bg-muted hover:rounded-full";
            }

            return (
              <button
                key={num}
                type="button"
                disabled={isDisabled}
                onClick={() => onSelectDate(dt)}
                onMouseEnter={() => onHoverDate(dt)}
                onMouseLeave={() => onHoverDate(null)}
                aria-label={`${num} de ${MONTH_NAMES[month]} de ${year}`}
                className={cellClass}
              >
                <span>{num}</span>
                {isToday && !isStart && !isEnd ? (
                  <span className="absolute bottom-1 h-1 w-1 rounded-full bg-indigo-500 dark:bg-indigo-400" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Navigation header */}
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() =>
            onViewDateChange(
              new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1)
            )
          }
          className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:pointer-events-none transition-colors"
          aria-label="Mes anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="text-[11px] font-medium text-muted-foreground">
          Navegar meses
        </span>

        <button
          type="button"
          disabled={!canGoNext}
          onClick={() =>
            onViewDateChange(
              new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1)
            )
          }
          className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:pointer-events-none transition-colors"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Dual month calendar view (single on small mobile, dual on md+) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
        {renderMonthGrid(month1)}
        <div className="hidden md:block">{renderMonthGrid(month2)}</div>
      </div>
    </div>
  );
}
