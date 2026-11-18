import type { OrdersKpiSummary } from "@/lib/metrics/orderMetrics";
import type {
  CityMetricRow,
  DeviceMetricRow,
  PeriodComparison,
} from "@/types/domain";

export const SPANISH_DAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;

export function formatDayOfWeek(day: number): string {
  // ISO day: 1 = Monday, 7 = Sunday
  return SPANISH_DAYS[day - 1] ?? "Día";
}

export function computePeriodComparison(
  currentKpi: Pick<
    OrdersKpiSummary,
    "paidRevenue" | "paidOrders" | "aov" | "closeRatePct"
  >,
  prevKpi?: Pick<
    OrdersKpiSummary,
    "paidRevenue" | "paidOrders" | "aov" | "closeRatePct"
  > | null
): PeriodComparison {
  if (!prevKpi) {
    return {
      revenueGrowthPct: null,
      paidOrdersGrowthPct: null,
      aovGrowthPct: null,
      closeRateDiffPp: null,
    };
  }

  const revenueGrowthPct =
    prevKpi.paidRevenue > 0
      ? Number(
          (
            ((currentKpi.paidRevenue - prevKpi.paidRevenue) /
              prevKpi.paidRevenue) *
            100
          ).toFixed(1)
        )
      : null;

  const paidOrdersGrowthPct =
    prevKpi.paidOrders > 0
      ? Number(
          (
            ((currentKpi.paidOrders - prevKpi.paidOrders) /
              prevKpi.paidOrders) *
            100
          ).toFixed(1)
        )
      : null;

  const aovGrowthPct =
    prevKpi.aov > 0
      ? Number(
          (((currentKpi.aov - prevKpi.aov) / prevKpi.aov) * 100).toFixed(1)
        )
      : null;

  const closeRateDiffPp = Number(
    (currentKpi.closeRatePct - prevKpi.closeRatePct).toFixed(1)
  );

  return {
    revenueGrowthPct,
    paidOrdersGrowthPct,
    aovGrowthPct,
    closeRateDiffPp,
  };
}

export function normalizeCities(
  rawCities: CityMetricRow[] = [],
  totalPaidRevenue: number = 0
): CityMetricRow[] {
  return rawCities.map((c) => {
    const rawName = (c.city ?? "").trim();
    const city =
      rawName.length > 0
        ? rawName.charAt(0).toUpperCase() + rawName.slice(1)
        : "Sin especificar";

    const sharePct =
      totalPaidRevenue > 0
        ? Number(((c.paidRevenue / totalPaidRevenue) * 100).toFixed(1))
        : 0;

    return {
      ...c,
      city,
      sharePct,
    };
  });
}

export function normalizeDevices(
  rawDevices: DeviceMetricRow[] = [],
  totalPaidRevenue: number = 0
): DeviceMetricRow[] {
  return rawDevices.map((d) => {
    const sharePct =
      totalPaidRevenue > 0
        ? Number(((d.paidRevenue / totalPaidRevenue) * 100).toFixed(1))
        : 0;

    return {
      ...d,
      sharePct,
    };
  });
}

export function getHeatmapIntensity(
  cellPaidOrders: number,
  maxPaidOrders: number
): number {
  if (maxPaidOrders <= 0 || cellPaidOrders <= 0) return 0;
  return Math.min(100, Math.round((cellPaidOrders / maxPaidOrders) * 100));
}
