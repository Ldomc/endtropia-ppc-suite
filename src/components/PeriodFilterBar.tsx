"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DateRangeCalendar } from "@/components/DateRangeCalendar";
import { PeriodDialogSidebar } from "@/components/PeriodDialogSidebar";
import {
  countDays,
  formatRangeText,
  parseIsoDate,
  SPANISH_MONTHS,
  toIsoDate,
} from "@/lib/metrics/dateRangeUtils";
import { getPeriodBounds } from "@/lib/metrics/periods";
import { savePeriodPreference } from "@/lib/metrics/periodStorage";
import type { PeriodKey } from "@/types/domain";

interface PeriodFilterBarProps {
  storeSlug: string;
  activePeriod: PeriodKey;
  basePath?: string;
  customStart?: string;
  customEnd?: string;
}

const PRIMARY_PRESETS: Array<{ key: PeriodKey; label: string }> = [
  { key: "this_month", label: "Este mes" },
  { key: "last_month", label: "Mes ant." },
  { key: "30d", label: "30 días" },
];

export function PeriodFilterBar({
  storeSlug,
  activePeriod,
  basePath = "/",
  customStart = "",
  customEnd = "",
}: PeriodFilterBarProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);

  const [draftStart, setDraftStart] = useState<Date | null>(null);
  const [draftEnd, setDraftEnd] = useState<Date | null>(null);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [viewDate, setViewDate] = useState<Date>(() => new Date());

  const isNonDefaultActive = !PRIMARY_PRESETS.some((p) => p.key === activePeriod);

  const { currentBounds, resolvedLabel } = useMemo(() => {
    const now = new Date();
    const b = getPeriodBounds(activePeriod, now, customStart, customEnd);
    let label = "Periodo";
    const found = PRIMARY_PRESETS.find((p) => p.key === activePeriod);
    if (found) {
      label = found.label;
    } else if (activePeriod === "7d") {
      label = "Últimos 7 días";
    } else if (activePeriod === "90d") {
      label = "Últimos 90 días";
    } else if (activePeriod === "this_year") {
      label = "Este año";
    } else if (activePeriod === "all") {
      label = "Histórico";
    } else if (activePeriod === "custom") {
      label = "Personalizado";
    }

    const startFallback =
      activePeriod === "all"
        ? new Date(2024, 0, 1)
        : new Date(now.getFullYear(), 0, 1);

    return {
      currentBounds: {
        start: b.start ?? startFallback,
        end: b.end ?? now,
      },
      resolvedLabel: label,
    };
  }, [activePeriod, customStart, customEnd]);

  function openDialog() {
    const s = parseIsoDate(customStart) ?? currentBounds.start;
    const e = parseIsoDate(customEnd) ?? currentBounds.end;
    setDraftStart(s);
    setDraftEnd(e);
    setHoverDate(null);
    setViewDate(new Date(s.getFullYear(), s.getMonth(), 1));
    setDialogOpen(true);
  }

  function handleSelectDate(dt: Date) {
    if (!draftStart || draftEnd) {
      setDraftStart(dt);
      setDraftEnd(null);
      setHoverDate(null);
    } else {
      if (dt < draftStart) {
        setDraftEnd(draftStart);
        setDraftStart(dt);
      } else {
        setDraftEnd(dt);
      }
      setHoverDate(null);
    }
  }

  function applySelection(start: Date, end: Date) {
    setDialogOpen(false);
    const sIso = toIsoDate(start);
    const eIso = toIsoDate(end);
    savePeriodPreference({ period: "custom", start: sIso, end: eIso });
    const query = new URLSearchParams({ store: storeSlug, period: "custom", start: sIso, end: eIso });
    router.push(`${basePath}?${query.toString()}`);
  }

  function applyPresetKey(key: PeriodKey) {
    setDialogOpen(false);
    savePeriodPreference({ period: key });
    const query = new URLSearchParams({ store: storeSlug, period: key });
    router.push(`${basePath}?${query.toString()}`);
  }

  const draftDays = draftStart && draftEnd ? countDays(draftStart, draftEnd) : null;

  return (
    <div className="space-y-1.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <nav
          aria-label="Filtro de periodo"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-card/70 p-1 shadow-xs backdrop-blur-sm"
        >
          {PRIMARY_PRESETS.map((option) => {
            const isActive = option.key === activePeriod;
            return (
              <Link
                key={option.key}
                href={`${basePath}?store=${encodeURIComponent(storeSlug)}&period=${option.key}`}
                onClick={() => savePeriodPreference({ period: option.key })}
                className={`relative inline-flex items-center justify-center rounded-lg px-3 py-1 text-xs font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {option.label}
              </Link>
            );
          })}

          <Button
            type="button"
            variant={isNonDefaultActive ? "default" : "ghost"}
            size="sm"
            onClick={openDialog}
            className={`h-7 w-8 p-0 flex items-center justify-center rounded-lg transition-all duration-150 ${
              isNonDefaultActive
                ? "bg-indigo-600 text-white font-semibold shadow-xs hover:bg-indigo-700"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
            aria-label="Seleccionar periodo personalizado"
            title="Seleccionar periodo personalizado"
          >
            <CalendarIcon className="h-3.5 w-3.5" />
          </Button>
        </nav>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] text-muted-foreground">
        <span className="font-semibold text-foreground">{resolvedLabel}:</span>
        <span className="font-mono">{formatRangeText(currentBounds.start, currentBounds.end)}</span>
        <span>·</span>
        <span className="font-mono font-medium text-foreground">{countDays(currentBounds.start, currentBounds.end)} días</span>
        {isNonDefaultActive ? (
          <button
            type="button"
            onClick={() => {
              savePeriodPreference({ period: "this_month" });
              router.push(`${basePath}?store=${encodeURIComponent(storeSlug)}&period=this_month`);
            }}
            className="ml-1 inline-flex items-center gap-1 rounded border border-border/60 bg-muted/60 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Restablecer a Este mes"
          >
            <X className="h-2.5 w-2.5" />
            <span>Restablecer</span>
          </button>
        ) : null}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[92vh] flex flex-col p-4 sm:p-6 overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-indigo-500" />
              <span>Seleccionar periodo</span>
            </DialogTitle>
            <DialogDescription>
              Elige un atajo o marca el inicio y el fin en el calendario interactivo.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto overscroll-contain py-2 my-1 border-y border-border/60">
            <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] gap-4">
              <PeriodDialogSidebar
                selectedStart={draftStart}
                selectedEnd={draftEnd}
                activePeriod={activePeriod}
                onSelectPreset={(key) => applyPresetKey(key)}
                onSelectRange={(s, e) => applySelection(s, e)}
              />

              <div className="md:pl-2">
                <DateRangeCalendar
                  startDate={draftStart}
                  endDate={draftEnd}
                  hoverDate={hoverDate}
                  viewDate={viewDate}
                  onSelectDate={handleSelectDate}
                  onHoverDate={setHoverDate}
                  onViewDateChange={setViewDate}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pt-1">
            <div className="text-left">
              {draftStart && draftEnd ? (
                <div className="space-y-0.5">
                  <p className="font-mono text-xs font-semibold text-foreground">
                    {formatRangeText(draftStart, draftEnd)} · {draftDays} días
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Se comparará con el periodo anterior de {draftDays} días.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {draftStart
                    ? `${draftStart.getDate()} ${SPANISH_MONTHS[draftStart.getMonth()]} – Elige la fecha final en el calendario`
                    : "Elige una fecha de inicio en el calendario"}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={!draftStart || !draftEnd}
                onClick={() => {
                  if (draftStart && draftEnd) {
                    applySelection(draftStart, draftEnd);
                  }
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
              >
                Aplicar periodo
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
