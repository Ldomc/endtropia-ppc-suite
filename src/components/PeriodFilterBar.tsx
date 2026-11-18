"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar as CalendarIcon, CalendarDays, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
  { key: "this_year", label: "Este año" },
  { key: "all", label: "Histórico" },
];

export function PeriodFilterBar({
  storeSlug,
  activePeriod,
  basePath = "/",
  customStart = "",
  customEnd = "",
}: PeriodFilterBarProps) {
  const router = useRouter();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [startDate, setStartDate] = useState(customStart);
  const [endDate, setEndDate] = useState(customEnd);

  function applyCustomRange(start: string, end: string) {
    setCalendarOpen(false);
    const query = new URLSearchParams({
      store: storeSlug,
      period: "custom",
    });
    if (start) query.set("start", start);
    if (end) query.set("end", end);
    router.push(`${basePath}?${query.toString()}`);
  }

  function applyQuickMonth(year: number, monthZeroIndexed: number) {
    const s = new Date(Date.UTC(year, monthZeroIndexed, 1));
    const e = new Date(Date.UTC(year, monthZeroIndexed + 1, 1));
    applyCustomRange(s.toISOString().slice(0, 10), e.toISOString().slice(0, 10));
  }

  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth();

  const monthOptions = [
    { label: "Mes actual", y: currentYear, m: currentMonth },
    { label: "Mes anterior", y: currentMonth === 0 ? currentYear - 1 : currentYear, m: (currentMonth + 11) % 12 },
    { label: "Hace 2 meses", y: currentMonth <= 1 ? currentYear - 1 : currentYear, m: (currentMonth + 10) % 12 },
    { label: "Hace 3 meses", y: currentMonth <= 2 ? currentYear - 1 : currentYear, m: (currentMonth + 9) % 12 },
  ];

  const isCustomActive = activePeriod === "custom";

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      {/* Segmented presets bar */}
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

        {/* More options / Calendar trigger button */}
        <Button
          type="button"
          variant={isCustomActive ? "default" : "ghost"}
          size="sm"
          onClick={() => setCalendarOpen(true)}
          className={`h-7 px-2.5 text-xs gap-1.5 ${
            isCustomActive
              ? "bg-indigo-600 text-white font-semibold shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <CalendarIcon className="h-3 w-3" />
          <span>{isCustomActive ? "Personalizado" : "Más periodos..."}</span>
        </Button>
      </nav>

      {/* Active custom range indicator */}
      {isCustomActive && (customStart || customEnd) ? (
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 px-2.5 py-1 text-xs font-mono border-indigo-500/30 text-indigo-600 dark:text-indigo-400">
            <CalendarDays className="h-3 w-3 text-indigo-500" />
            <span>
              {customStart || "Inicio"} → {customEnd || "Hoy"}
            </span>
            <button
              type="button"
              onClick={() => router.push(`${basePath}?store=${encodeURIComponent(storeSlug)}&period=30d`)}
              className="ml-1 text-muted-foreground hover:text-foreground"
              title="Restablecer a 30 días"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        </div>
      ) : null}

      {/* Calendar & Custom Range Dialog */}
      <Dialog open={calendarOpen} onOpenChange={setCalendarOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-indigo-500" />
              <span>Seleccionar periodo o rango libre</span>
            </DialogTitle>
            <DialogDescription>
              Elige un trimestre, mes cerrado o define un rango exacto de fechas.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            {/* Quick Presets */}
            <div>
              <p className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px] mb-2">
                Opciones rápidas
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCalendarOpen(false);
                    router.push(`${basePath}?store=${encodeURIComponent(storeSlug)}&period=7d`);
                  }}
                  className="text-xs justify-start"
                >
                  Últimos 7 días
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCalendarOpen(false);
                    router.push(`${basePath}?store=${encodeURIComponent(storeSlug)}&period=90d`);
                  }}
                  className="text-xs justify-start"
                >
                  Últimos 90 días
                </Button>
              </div>
            </div>

            {/* Select by Month */}
            <div>
              <p className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px] mb-2">
                Meses cerrados
              </p>
              <div className="grid grid-cols-2 gap-2">
                {monthOptions.map((opt) => (
                  <Button
                    key={`${opt.y}-${opt.m}`}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => applyQuickMonth(opt.y, opt.m)}
                    className="text-xs justify-start font-mono"
                  >
                    {String(opt.m + 1).padStart(2, "0")}/{opt.y} ({opt.label})
                  </Button>
                ))}
              </div>
            </div>

            {/* Custom Date Range Picker */}
            <div className="border-t border-border/70 pt-3">
              <p className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px] mb-2">
                Rango libre de fechas
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="start-date" className="block text-muted-foreground text-[11px] mb-1">
                    Desde fecha
                  </label>
                  <Input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="end-date" className="block text-muted-foreground text-[11px] mb-1">
                    Hasta fecha
                  </label>
                  <Input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setCalendarOpen(false)}>
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={() => applyCustomRange(startDate, endDate)}
              disabled={!startDate && !endDate}
              className="bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              Aplicar rango
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
