import type { PeriodKey } from "@/types/domain";

export const SPANISH_MONTHS = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic"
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
