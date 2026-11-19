"use client";

import type {
  DateShortcutOption,
  MonthShortcutOption,
} from "@/lib/metrics/dateRangeUtils";
import type { PeriodKey } from "@/types/domain";

interface PeriodDialogSidebarProps {
  presets: DateShortcutOption[];
  months: MonthShortcutOption[];
  onSelectPreset: (key?: PeriodKey, s?: Date, e?: Date) => void;
  onSelectMonth: (s: Date, e: Date) => void;
}

export function PeriodDialogSidebar({
  presets,
  months,
  onSelectPreset,
  onSelectMonth,
}: PeriodDialogSidebarProps) {
  return (
    <div className="space-y-3 md:border-r md:border-border/60 md:pr-4">
      <div>
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Atajos
        </p>
        <div className="flex flex-col gap-0.5">
          {presets.map((sc) => (
            <button
              key={sc.label}
              type="button"
              onClick={() => onSelectPreset(sc.key, sc.s, sc.e)}
              className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-foreground hover:bg-muted transition-colors"
            >
              <span>{sc.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Meses
        </p>
        <div className="flex flex-col gap-0.5">
          {months.map((mOpt) => (
            <button
              key={mOpt.label}
              type="button"
              onClick={() => onSelectMonth(mOpt.s, mOpt.e)}
              className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs capitalize text-foreground hover:bg-muted transition-colors"
            >
              <span>{mOpt.label}</span>
              {mOpt.isCurrent ? (
                <span className="rounded bg-amber-500/15 px-1 py-0.2 text-[9px] font-medium text-amber-700 dark:text-amber-300">
                  en curso
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
