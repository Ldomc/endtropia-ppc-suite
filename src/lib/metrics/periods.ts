import type { ChannelExpense, OrderRecord, PeriodKey } from "../../types/domain.ts";

export const VALID_PERIODS: readonly PeriodKey[] = [
  "7d",
  "30d",
  "90d",
  "this_month",
  "last_month",
  "this_year",
  "all",
  "custom",
];

export const DEFAULT_PERIOD: PeriodKey = "this_month";

export function parsePeriodKey(raw?: string | null): PeriodKey {
  return VALID_PERIODS.includes(raw as PeriodKey) ? (raw as PeriodKey) : DEFAULT_PERIOD;
}

export function getPeriodBounds(
  period: PeriodKey,
  now: Date = new Date(),
  customStart?: string | null,
  customEnd?: string | null
): { start: Date | null; end: Date | null } {
  if (period === "all") return { start: null, end: null };

  if (period === "custom") {
    let s: Date | null = null;
    let e: Date | null = null;
    if (customStart) {
      s = customStart.length <= 10
        ? new Date(`${customStart}T00:00:00.000Z`)
        : new Date(customStart);
    }
    if (customEnd) {
      e = customEnd.length <= 10
        ? new Date(`${customEnd}T23:59:59.999Z`)
        : new Date(customEnd);
    }
    return {
      start: s && !Number.isNaN(s.getTime()) ? s : null,
      end: e && !Number.isNaN(e.getTime()) ? e : null,
    };
  }

  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();

  if (period === "this_month") {
    return { start: new Date(Date.UTC(y, m, 1)), end: null };
  }
  if (period === "last_month") {
    return {
      start: new Date(Date.UTC(y, m - 1, 1)),
      end: new Date(Date.UTC(y, m, 1)),
    };
  }
  if (period === "this_year") {
    return { start: new Date(Date.UTC(y, 0, 1)), end: null };
  }

  const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;
  return { start: new Date(now.getTime() - days * 86_400_000), end: null };
}

export function getPreviousPeriodBounds(
  period: PeriodKey,
  now: Date = new Date(),
  customStart?: string | null,
  customEnd?: string | null
): { start: Date | null; end: Date | null } {
  if (period === "all") return { start: null, end: null };

  if (period === "custom") {
    const { start: s, end: e } = getPeriodBounds("custom", now, customStart, customEnd);
    if (s && e) {
      const delta = e.getTime() - s.getTime();
      return {
        start: new Date(s.getTime() - delta),
        end: s,
      };
    }
    return { start: null, end: null };
  }

  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();

  if (period === "this_month") {
    return {
      start: new Date(Date.UTC(y, m - 1, 1)),
      end: new Date(Date.UTC(y, m, 1)),
    };
  }
  if (period === "last_month") {
    return {
      start: new Date(Date.UTC(y, m - 2, 1)),
      end: new Date(Date.UTC(y, m - 1, 1)),
    };
  }
  if (period === "this_year") {
    return {
      start: new Date(Date.UTC(y - 1, 0, 1)),
      end: new Date(Date.UTC(y, 0, 1)),
    };
  }

  const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;
  return {
    start: new Date(now.getTime() - 2 * days * 86_400_000),
    end: new Date(now.getTime() - days * 86_400_000),
  };
}

export function filterOrdersByPeriod(
  orders: readonly OrderRecord[],
  period: PeriodKey,
  now: Date = new Date()
): OrderRecord[] {
  const { start, end } = getPeriodBounds(period, now);
  if (!start && !end) return [...orders];

  const startMs = start?.getTime() ?? -Infinity;
  const endMs = end?.getTime() ?? Infinity;

  return orders.filter((order) => {
    const ts = Date.parse(order.ordered_at);
    return !Number.isNaN(ts) && ts >= startMs && ts < endMs;
  });
}

export function filterExpensesByPeriod(
  expenses: readonly ChannelExpense[],
  period: PeriodKey,
  now: Date = new Date()
): ChannelExpense[] {
  const { start, end } = getPeriodBounds(period, now);
  if (!start && !end) return [...expenses];

  const startYm = start
    ? start.getUTCFullYear() * 12 + start.getUTCMonth()
    : -Infinity;
  const endYm = end
    ? end.getUTCFullYear() * 12 + end.getUTCMonth() - 1
    : now.getUTCFullYear() * 12 + now.getUTCMonth();

  return expenses.filter((exp) => {
    const ym = exp.period_year * 12 + (exp.period_month - 1);
    return ym >= startYm && ym <= endYm;
  });
}
