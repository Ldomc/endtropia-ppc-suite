import type { DailyMetricRow, HeatmapCell } from "../../types/domain.ts";

export const SPANISH_DAY_NAMES = [
  "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"
] as const;

export const SHORT_DAY_NAMES = [
  "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"
] as const;

export interface TimingBandConfig {
  name: string;
  label: string;
  startHour: number;
  endHour: number; // exclusive
}

export const TIMING_BANDS: readonly TimingBandConfig[] = [
  { name: "Madrugada", label: "0–6 h", startHour: 0, endHour: 7 },
  { name: "Mañana", label: "7–11 h", startHour: 7, endHour: 12 },
  { name: "Mediodía", label: "12–14 h", startHour: 12, endHour: 15 },
  { name: "Tarde", label: "15–19 h", startHour: 15, endHour: 20 },
  { name: "Noche", label: "20–23 h", startHour: 20, endHour: 24 },
];

export interface TimingBandStat {
  name: string;
  label: string;
  orders: number;
  revenue: number;
  pct: number;
  perH: number;
  startHour: number;
  endHour: number;
}

export interface NaturalWeekStat {
  label: string;
  startDate: string;
  endDate: string;
  days: number;
  orders: number;
  revenue: number;
  avgPerDay: number;
  ticketMedio: number;
  deltaPct: number | null;
  isPartial: boolean;
}

export interface TimingAnalyticsSummary {
  matrix: number[][]; // 7 days x 24 hours
  revenueMatrix: number[][];
  hourTotals: number[];
  dayTotals: number[];
  maxHourOrders: number;
  maxDayOrders: number;
  topHours: number[];
  peakCellOrders: number;
  peakLabels: string[];
  totalOrders: number;
  totalRevenue: number;
  aov: number;
  ordersPerDay: number;
  bands: TimingBandStat[];
  bandMatrix: number[][]; // 7 days x 5 bands
  maxBandCellOrders: number;
  weeks: NaturalWeekStat[];
  bestDayIndex: number;
  weakestDayIndex: number;
}

export function computeTimingAnalytics(
  heatmap: readonly HeatmapCell[],
  daily: readonly DailyMetricRow[] = []
): TimingAnalyticsSummary {
  const matrix: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
  const revenueMatrix: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));

  let totalOrders = 0;
  let totalRevenue = 0;

  for (const cell of heatmap) {
    const dIdx = Math.max(0, Math.min(6, cell.dayOfWeek - 1));
    const hIdx = Math.max(0, Math.min(23, cell.hourOfDay));
    const orders = cell.paidOrders;
    matrix[dIdx]![hIdx] = orders;
    revenueMatrix[dIdx]![hIdx] = cell.paidRevenue;
    totalOrders += orders;
    totalRevenue += cell.paidRevenue;
  }

  const hourTotals = Array.from({ length: 24 }, (_, h) =>
    matrix.reduce((acc, row) => acc + (row[h] ?? 0), 0)
  );

  const dayTotals = matrix.map((row) => row.reduce((a, b) => a + b, 0));

  const maxHourOrders = Math.max(...hourTotals, 1);
  const maxDayOrders = Math.max(...dayTotals, 1);

  // Top 4 hours
  const topHours = hourTotals
    .map((orders, h) => ({ orders, h }))
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 4)
    .map((x) => x.h)
    .sort((a, b) => a - b);

  // Peak cells
  let peakCellOrders = 0;
  matrix.forEach((row) => {
    row.forEach((v) => {
      if (v > peakCellOrders) peakCellOrders = v;
    });
  });

  const peakLabels: string[] = [];
  if (peakCellOrders > 0) {
    matrix.forEach((row, d) => {
      row.forEach((v, h) => {
        if (v === peakCellOrders) {
          const dayName = SHORT_DAY_NAMES[d] ?? "";
          peakLabels.push(`${dayName} ${h}:00h`);
        }
      });
    });
  }

  // Bands aggregation
  const safeTotal = Math.max(totalOrders, 1);
  const bands: TimingBandStat[] = TIMING_BANDS.map((b) => {
    let bandOrders = 0;
    let bandRevenue = 0;
    for (let h = b.startHour; h < b.endHour; h++) {
      bandOrders += hourTotals[h] ?? 0;
      matrix.forEach((row, d) => {
        bandRevenue += revenueMatrix[d]?.[h] ?? 0;
      });
    }
    const duration = b.endHour - b.startHour;
    return {
      name: b.name,
      label: b.label,
      orders: bandOrders,
      revenue: bandRevenue,
      pct: (bandOrders / safeTotal) * 100,
      perH: duration > 0 ? bandOrders / duration : 0,
      startHour: b.startHour,
      endHour: b.endHour,
    };
  });

  // Day x Band matrix
  const bandMatrix: number[][] = Array.from({ length: 7 }, (_, d) =>
    TIMING_BANDS.map((b) => {
      let sum = 0;
      for (let h = b.startHour; h < b.endHour; h++) {
        sum += matrix[d]?.[h] ?? 0;
      }
      return sum;
    })
  );

  let maxBandCellOrders = 1;
  bandMatrix.forEach((row) => {
    row.forEach((v) => {
      if (v > maxBandCellOrders) maxBandCellOrders = v;
    });
  });

  // Weeks aggregation from daily
  const sortedDaily = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  const weekGroups: Array<{
    days: DailyMetricRow[];
  }> = [];

  let currentGroup: DailyMetricRow[] = [];
  for (const d of sortedDaily) {
    currentGroup.push(d);
    // 7 is Sunday (end of natural week)
    if (d.dayOfWeek === 7) {
      weekGroups.push({ days: currentGroup });
      currentGroup = [];
    }
  }
  if (currentGroup.length > 0) {
    weekGroups.push({ days: currentGroup });
  }

  const weeks: NaturalWeekStat[] = weekGroups.map((grp, idx) => {
    const firstDay = grp.days[0];
    const lastDay = grp.days[grp.days.length - 1];
    const daysCount = grp.days.length;
    const orders = grp.days.reduce((acc, d) => acc + d.paidOrders, 0);
    const revenue = grp.days.reduce((acc, d) => acc + d.paidRevenue, 0);
    const avgPerDay = daysCount > 0 ? orders / daysCount : 0;
    const ticketMedio = orders > 0 ? revenue / orders : 0;

    let deltaPct: number | null = null;
    if (idx > 0) {
      const prev = weekGroups[idx - 1];
      const prevDays = prev ? prev.days.length : 0;
      const prevOrders = prev ? prev.days.reduce((acc, d) => acc + d.paidOrders, 0) : 0;
      const prevAvg = prevDays > 0 ? prevOrders / prevDays : 0;
      if (prevAvg > 0) {
        deltaPct = ((avgPerDay - prevAvg) / prevAvg) * 100;
      }
    }

    const firstDateLabel = firstDay ? firstDay.date.slice(5) : "";
    const lastDateLabel = lastDay ? lastDay.date.slice(5) : "";
    const label =
      firstDateLabel === lastDateLabel
        ? firstDateLabel
        : `${firstDateLabel} – ${lastDateLabel}`;

    return {
      label,
      startDate: firstDay?.date ?? "",
      endDate: lastDay?.date ?? "",
      days: daysCount,
      orders,
      revenue,
      avgPerDay,
      ticketMedio,
      deltaPct,
      isPartial: daysCount < 7,
    };
  });

  // Best & weakest day
  let bestDayIndex = 0;
  let weakestDayIndex = 0;
  dayTotals.forEach((val, idx) => {
    if (val > (dayTotals[bestDayIndex] ?? 0)) bestDayIndex = idx;
    if (val < (dayTotals[weakestDayIndex] ?? Infinity)) weakestDayIndex = idx;
  });

  const periodDays = Math.max(daily.length, 1);
  const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const ordersPerDay = totalOrders / periodDays;

  return {
    matrix,
    revenueMatrix,
    hourTotals,
    dayTotals,
    maxHourOrders,
    maxDayOrders,
    topHours,
    peakCellOrders,
    peakLabels,
    totalOrders,
    totalRevenue,
    aov,
    ordersPerDay,
    bands,
    bandMatrix,
    maxBandCellOrders,
    weeks,
    bestDayIndex,
    weakestDayIndex,
  };
}
