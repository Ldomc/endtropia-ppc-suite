"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
import { getPeriodBounds, parsePeriodKey } from "@/lib/metrics/periods";
import { loadPeriodPreference, savePeriodPreference } from "@/lib/metrics/periodStorage";
import type { PeriodKey } from "@/types/domain";

interface SidebarPeriodSelectorProps {
  storeSlug: string;
  isCollapsed?: boolean;
  isMobileTopBar?: boolean;
}

const PRIMARY_PRESETS: Array<{ key: PeriodKey; label: string }> = [
  { key: "this_month", label: "Este mes" },
  { key: "last_month", label: "Mes ant." },
  { key: "30d", label: "30 días" },
];

const PERIOD_AWARE_PATHS = new Set(["/", "/orders", "/fraud", "/operations"]);

export function SidebarPeriodSelector({
  storeSlug,
  isCollapsed = false,
  isMobileTopBar = false,
  variant = "header",
}: SidebarPeriodSelectorProps & { variant?: "header" | "sidebar" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activePeriod = parsePeriodKey(searchParams.get("period"));
  const customStart = searchParams.get("start") ?? "";
  const customEnd = searchParams.get("end") ?? "";

  const [dialogOpen, setDialogOpen] = useState(false);
  const [draftStart, setDraftStart] = useState<Date | null>(null);
  const [draftEnd, setDraftEnd] = useState<Date | null>(null);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [viewDate, setViewDate] = useState<Date>(() => new Date());

  const { currentBounds, resolvedLabel, rangeSubtitle } = useMemo(() => {
    const now = new Date();
    const b = getPeriodBounds(activePeriod, now, customStart, customEnd);
    const found = PRIMARY_PRESETS.find((p) => p.key === activePeriod);
    const label = found ? found.label
      : activePeriod === "7d" ? "Últimos 7 días"
      : activePeriod === "90d" ? "Últimos 90 días"
      : activePeriod === "this_year" ? "Este año"
      : activePeriod === "all" ? "Histórico" : "Personalizado";
    const s = b.start ?? (activePeriod === "all" ? new Date(2024, 0, 1) : new Date(now.getFullYear(), 0, 1));
    const e = b.end ?? now;
    const sub = activePeriod === "this_month"
      ? `${SPANISH_MONTHS[now.getMonth()]} ${now.getFullYear()}`
      : `${formatRangeText(s, e)} · ${countDays(s, e)} días`;
    return { currentBounds: { start: s, end: e }, resolvedLabel: label, rangeSubtitle: sub };
  }, [activePeriod, customStart, customEnd]);

  function getTargetPath(): string {
    return PERIOD_AWARE_PATHS.has(pathname) ? pathname : "/";
  }

  useEffect(() => {
    if (!PERIOD_AWARE_PATHS.has(pathname)) return;
    const periodInUrl = searchParams.get("period");
    if (!periodInUrl) {
      const stored = loadPeriodPreference();
      if (stored && (stored.period !== "this_month" || stored.start || stored.end)) {
        const p = new URLSearchParams(searchParams.toString());
        p.set("store", storeSlug);
        p.set("period", stored.period);
        if (stored.start) p.set("start", stored.start);
        if (stored.end) p.set("end", stored.end);
        router.replace(`${pathname}?${p.toString()}`);
      }
    } else {
      savePeriodPreference({ period: activePeriod, start: customStart || undefined, end: customEnd || undefined });
    }
  }, [searchParams, activePeriod, customStart, customEnd, storeSlug, router, pathname]);

  function buildHref(key: PeriodKey): string {
    const p = new URLSearchParams(searchParams.toString());
    p.set("store", storeSlug);
    p.set("period", key);
    p.delete("start");
    p.delete("end");
    return `${getTargetPath()}?${p.toString()}`;
  }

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
      setDraftStart(dt); setDraftEnd(null); setHoverDate(null);
    } else {
      if (dt < draftStart) { setDraftEnd(draftStart); setDraftStart(dt); }
      else { setDraftEnd(dt); }
      setHoverDate(null);
    }
  }

  function applySelection(start: Date, end: Date) {
    setDialogOpen(false);
    const sIso = toIsoDate(start);
    const eIso = toIsoDate(end);
    savePeriodPreference({ period: "custom", start: sIso, end: eIso });
    const p = new URLSearchParams(searchParams.toString());
    p.set("store", storeSlug);
    p.set("period", "custom");
    p.set("start", sIso);
    p.set("end", eIso);
    router.push(`${getTargetPath()}?${p.toString()}`);
  }

  function applyPresetKey(key: PeriodKey) {
    setDialogOpen(false);
    savePeriodPreference({ period: key });
    const p = new URLSearchParams(searchParams.toString());
    p.set("store", storeSlug);
    p.set("period", key);
    p.delete("start");
    p.delete("end");
    router.push(`${getTargetPath()}?${p.toString()}`);
  }

  const dialogElement = (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogContent className="max-w-[920px] p-0 gap-0 overflow-hidden bg-card border-border shadow-2xl max-h-[92vh] flex flex-col">
        <DialogHeader className="p-4 border-b border-border/80 bg-muted/20 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-primary" />
              <DialogTitle className="text-sm font-bold text-foreground">Seleccionar Periodo de Auditoría</DialogTitle>
            </div>
            <button type="button" onClick={() => setDialogOpen(false)} className="rounded-lg p-1 text-muted-foreground hover:bg-muted">
              <X className="h-4 w-4" />
            </button>
          </div>
          <DialogDescription className="text-xs text-muted-foreground mt-0.5">
            Selecciona un rango en el calendario o pulsa en cualquier atajo preconfigurado.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto min-h-0 flex flex-col md:flex-row">
          <PeriodDialogSidebar
            selectedStart={draftStart}
            selectedEnd={draftEnd}
            activePeriod={activePeriod}
            onSelectPreset={applyPresetKey}
            onSelectRange={applySelection}
          />
          <div className="flex-1 p-5 bg-background flex flex-col justify-between">
            <DateRangeCalendar
              viewDate={viewDate}
              onViewDateChange={setViewDate}
              startDate={draftStart}
              endDate={draftEnd}
              hoverDate={hoverDate}
              onSelectDate={handleSelectDate}
              onHoverDate={setHoverDate}
            />
          </div>
        </div>

        <DialogFooter className="p-3.5 px-4 border-t border-border/80 bg-muted/20 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {draftStart && draftEnd ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-background border border-border/80 text-xs font-mono text-foreground font-medium shadow-2xs">
                <CalendarIcon className="h-3.5 w-3.5 text-primary" />
                {formatRangeText(draftStart, draftEnd)} · {countDays(draftStart, draftEnd)} días
              </span>
            ) : (
              <span className="text-xs text-muted-foreground font-medium">Selecciona un rango en el calendario</span>
            )}
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button
              type="button"
              size="sm"
              onClick={() => draftStart && applySelection(draftStart, draftEnd ?? draftStart)}
              disabled={!draftStart}
              className="bg-primary text-primary-foreground font-medium shadow-xs"
            >
              Aplicar Periodo
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  if (variant === "header" && !isCollapsed && !isMobileTopBar) {
    return (
      <>
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-border/90 bg-card p-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none">
          <div className="hidden sm:flex items-center gap-0.5">
            {PRIMARY_PRESETS.map((preset) => (
              <Link
                key={preset.key}
                href={buildHref(preset.key)}
                onClick={() => savePeriodPreference({ period: preset.key })}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  activePeriod === preset.key
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {preset.label}
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={openDialog}
            title={`Periodo activo: ${resolvedLabel} (${rangeSubtitle})`}
            className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
              !PRIMARY_PRESETS.some((p) => p.key === activePeriod)
                ? "bg-primary/10 text-primary"
                : "text-foreground hover:bg-muted"
            }`}
          >
            <CalendarIcon className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="font-mono text-[11px]">{rangeSubtitle}</span>
          </button>
        </div>
        {dialogElement}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
        title={`Periodo: ${resolvedLabel} (${rangeSubtitle})`}
      >
        <CalendarIcon className="h-3.5 w-3.5 text-primary" />
        <span className="truncate max-w-[110px]">{resolvedLabel}</span>
      </button>
      {dialogElement}
    </>
  );
}
