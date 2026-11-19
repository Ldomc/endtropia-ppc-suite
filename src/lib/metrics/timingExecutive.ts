import { formatEur } from "../format.ts";
import {
  SPANISH_DAY_NAMES,
  type TimingAnalyticsSummary,
} from "./timingInsights.ts";

export type TimingInsightTab = "res" | "sem" | "fra" | "pat" | "cal";

export interface TimingInsightParagraphs {
  primary: string;
  secondary?: string;
  decision?: string;
}

export function generateTimingExecutiveReport(
  summary: TimingAnalyticsSummary,
  tab: TimingInsightTab
): TimingInsightParagraphs {
  const {
    dayTotals,
    topHours,
    peakCellOrders,
    peakLabels,
    bands,
    weeks,
    bestDayIndex,
    weakestDayIndex,
    totalOrders,
  } = summary;

  if (totalOrders === 0) {
    return {
      primary: "Sin pedidos registrados en la ventana temporal seleccionada.",
      decision: "Prueba a seleccionar un periodo más amplio en el selector superior.",
    };
  }

  const bestDay = SPANISH_DAY_NAMES[bestDayIndex] ?? "Lunes";
  const weakestDay = SPANISH_DAY_NAMES[weakestDayIndex] ?? "Domingo";

  // Sorted days by order count
  const sortedDays = dayTotals
    .map((orders, idx) => ({ orders, idx }))
    .sort((a, b) => b.orders - a.orders);

  const topDay1 = SPANISH_DAY_NAMES[sortedDays[0]?.idx ?? 0] ?? "Lunes";
  const topDay2 = SPANISH_DAY_NAMES[sortedDays[1]?.idx ?? 1] ?? "Martes";

  // Top hours formatted
  const topHoursFmt = topHours.map((h) => `${h}:00h`).join(", ");

  // Strongest and weakest bands
  const sortedBands = [...bands].sort((a, b) => b.orders - a.orders);
  const weakestBand = sortedBands[sortedBands.length - 1];

  switch (tab) {
    case "res": {
      const topBandsOrders = (sortedBands[0]?.pct ?? 0) + (sortedBands[1]?.pct ?? 0);
      return {
        primary: `Refuerza ${topDay1.toLowerCase()} y ${topDay2.toLowerCase()}, con foco en las horas punta (${topHoursFmt}), donde se concentra la mayor densidad de compras.`,
        secondary: weakestBand
          ? `Evita sobrecargar cobertura o pauta en ${weakestBand.name.toLowerCase()} (${weakestBand.pct.toFixed(1)}% del volumen) ni en ${weakestDay.toLowerCase()}, el día con menor conversión.`
          : undefined,
        decision: `Las franjas ${sortedBands[0]?.name.toLowerCase() ?? ""} y ${sortedBands[1]?.name.toLowerCase() ?? ""} acumulan el ${topBandsOrders.toFixed(1)}% de la facturación del periodo.`,
      };
    }

    case "sem": {
      if (weeks.length === 0) {
        return { primary: "Sin datos semanales suficientes en este rango." };
      }
      const bestWeek = [...weeks].sort((a, b) => b.avgPerDay - a.avgPerDay)[0];
      const lastWeek = weeks[weeks.length - 1];

      return {
        primary: bestWeek
          ? `La semana de mayor ritmo fue ${bestWeek.label} con una media de ${bestWeek.avgPerDay.toFixed(1)} pedidos al día y ${formatEur(bestWeek.revenue)} cobrados.`
          : "Análisis por semanas naturales de lunes a domingo.",
        secondary:
          lastWeek?.deltaPct !== null && lastWeek?.deltaPct !== undefined
            ? `La última semana analizada registra una variación de ${lastWeek.deltaPct >= 0 ? "+" : ""}${lastWeek.deltaPct.toFixed(1)}% en pedidos diarios vs la anterior.`
            : undefined,
        decision: "Para decidir: comprueba si los picos coinciden con promociones o reposición de stock, y evalúa si el ticket medio compensa variaciones de volumen.",
      };
    }

    case "fra": {
      const afternoonMiddayPct =
        (bands.find((b) => b.name === "Mediodía")?.pct ?? 0) +
        (bands.find((b) => b.name === "Tarde")?.pct ?? 0);

      return {
        primary: `Mediodía y tarde concentran el ${afternoonMiddayPct.toFixed(1)}% de las ventas. Las horas con mayor volumen por hora son ${topHoursFmt}.`,
        secondary: weakestBand
          ? `La franja de ${weakestBand.name.toLowerCase()} (${weakestBand.orders} pedidos, ${weakestBand.pct.toFixed(1)}%) representa una actividad marginal.`
          : undefined,
        decision: "Para decidir: programa tus envíos de newsletter, pauta de campañas y refuerzo de soporte justo antes del inicio de las franjas más activas.",
      };
    }

    case "pat": {
      return {
        primary: `${bestDay} lidera el volumen semanal con ${dayTotals[bestDayIndex]} pedidos, mientras que ${weakestDay.toLowerCase()} registra la menor frecuencia (${dayTotals[weakestDayIndex]}).`,
        secondary:
          peakLabels.length > 0
            ? `Pico de máxima concentración: ${peakLabels.join(" y ")} con ${peakCellOrders} pedidos cobrados.`
            : undefined,
        decision: "Para decidir: evalúa si los picos horarios fuera de la media son compras corporativas o patrones repetitivos de los mismos clientes.",
      };
    }

    case "cal": {
      return {
        primary: `Calendario diario del mes para detectar picos atípicos frente a la cadencia habitual del negocio.`,
        decision: "Permite aislar días con campañas de email o promociones agresivas para verificar su impacto neto.",
      };
    }
  }
}
