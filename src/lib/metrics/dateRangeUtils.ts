import type { PeriodKey } from "@/types/domain";

export const SPANISH_MONTHS = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic"
] as const;

export const CAPITAL_SPANISH_MONTHS = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
] as const;

export const FULL_SPANISH_MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
] as const;

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseIsoDate(s?: string | null): Date | null {
  if (!s) return null;
  const parts = s.split("-").map(Number);
  if (parts.length < 3 || !parts[0] || !parts[1] || !parts[2]) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function formatRangeText(start: Date, end: Date): string {
  const isSameYear = start.getFullYear() === end.getFullYear();
  const isSameDay =
    isSameYear &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  if (isSameDay) {
    return `${start.getDate()} ${SPANISH_MONTHS[start.getMonth()]} ${start.getFullYear()}`;
  }
  if (isSameYear) {
    return `${start.getDate()} ${SPANISH_MONTHS[start.getMonth()]} – ${end.getDate()} ${SPANISH_MONTHS[end.getMonth()]} ${end.getFullYear()}`;
  }
  return `${start.getDate()} ${SPANISH_MONTHS[start.getMonth()]} ${start.getFullYear()} – ${end.getDate()} ${SPANISH_MONTHS[end.getMonth()]} ${end.getFullYear()}`;
}

export function countDays(start: Date, end: Date): number {
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  return Math.round(Math.abs(e - s) / 86_400_000) + 1;
}

export interface DateShortcutOption {
  label: string;
  s: Date;
  e: Date;
  key?: PeriodKey;
}

export interface MonthShortcutOption {
  label: string;
  isCurrent: boolean;
  s: Date;
  e: Date;
}

export interface QuarterOption {
  label: string;
  dateText: string;
  s: Date;
  e: Date;
  isFuture: boolean;
  isCurrent: boolean;
}

export interface MonthGridOption {
  label: string;
  fullName: string;
  s: Date;
  e: Date;
  isFuture: boolean;
  isCurrent: boolean;
}

export function computeQuarterOptions(
  year: number = new Date().getFullYear(),
  now: Date = new Date()
): QuarterOption[] {
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentQuarterIdx = Math.floor(currentMonth / 3);

  const qDefs = [
    { label: "1T", startM: 0, endM: 2, endD: 31, dateText: "1 ene – 31 mar" },
    { label: "2T", startM: 3, endM: 5, endD: 30, dateText: "1 abr – 30 jun" },
    { label: "3T", startM: 6, endM: 8, endD: 30, dateText: "1 jul – 30 sep" },
    { label: "4T", startM: 9, endM: 11, endD: 31, dateText: "1 oct – 31 dic" },
  ];

  return qDefs.map((q, idx) => {
    const s = new Date(year, q.startM, 1);
    let e = new Date(year, q.endM, q.endD);
    const isFuture = s > now;
    const isCurrent = year === currentYear && idx === currentQuarterIdx;

    if (isCurrent && e > now) {
      e = now;
    }

    return {
      label: q.label,
      dateText: q.dateText,
      s,
      e,
      isFuture,
      isCurrent,
    };
  });
}

export function compute12MonthOptions(
  year: number = new Date().getFullYear(),
  now: Date = new Date()
): MonthGridOption[] {
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  return CAPITAL_SPANISH_MONTHS.map((label, idx) => {
    const s = new Date(year, idx, 1);
    const endMonth = new Date(year, idx + 1, 0);
    const isFuture = s > now;
    const isCurrent = year === currentYear && idx === currentMonth;
    const e = isCurrent && endMonth > now ? now : endMonth;

    return {
      label,
      fullName: `${FULL_SPANISH_MONTHS[idx]} ${year}`,
      s,
      e,
      isFuture,
      isCurrent,
    };
  });
}

export function computeDateShortcuts(now: Date = new Date()): {
  presets: DateShortcutOption[];
  months: MonthShortcutOption[];
} {
  const y = now.getFullYear();
  const m = now.getMonth();
  const qStart = Math.floor(m / 3) * 3;

  const presets: DateShortcutOption[] = [
    {
      label: "Últimos 7 días",
      s: new Date(y, m, now.getDate() - 6),
      e: now,
      key: "7d",
    },
    {
      label: "Últimos 30 días",
      s: new Date(y, m, now.getDate() - 29),
      e: now,
      key: "30d",
    },
    {
      label: "Últimos 90 días",
      s: new Date(y, m, now.getDate() - 89),
      e: now,
      key: "90d",
    },
    {
      label: "Este trimestre",
      s: new Date(y, qStart, 1),
      e: now,
    },
    {
      label: "Trimestre anterior",
      s: new Date(y, qStart - 3, 1),
      e: new Date(y, qStart, 0),
    },
    {
      label: "Este año",
      s: new Date(y, 0, 1),
      e: now,
      key: "this_year",
    },
  ];

  const months: MonthShortcutOption[] = [0, 1, 2, 3].map((i) => {
    const dt = new Date(y, m - i, 1);
    const endMonth = new Date(dt.getFullYear(), dt.getMonth() + 1, 0);
    const isCurrent = endMonth > now;
    return {
      label: `${FULL_SPANISH_MONTHS[dt.getMonth()] ?? ""} ${dt.getFullYear()}`,
      isCurrent,
      s: dt,
      e: isCurrent ? now : endMonth,
    };
  });

  return { presets, months };
}
