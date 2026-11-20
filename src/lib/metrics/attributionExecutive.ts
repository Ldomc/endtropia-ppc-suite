import { formatEur } from "../format.ts";
import type {
  AttributionCrossFlowRow,
  AttributionRole,
  EnrichedAttributionRow,
  PlatformAttributionRow,
} from "./orderMetrics.ts";

export interface AttributionExecutiveReport {
  totalFirstRevenue: number;
  totalLastRevenue: number;
  topOriginator: {
    platform: string;
    firstRevenue: number;
    lastRevenue: number;
    deltaLostEur: number;
    firstSharePct: number;
    lastSharePct: number;
  } | null;
  topCloser: {
    platform: string;
    firstRevenue: number;
    lastRevenue: number;
    netGainEur: number;
    gainPct: number;
  } | null;
  financingAlert: {
    platform: string;
    firstRevenue: number;
    lastRevenue: number;
    excessEur: number;
  } | null;
  headline: string;
  insights: string[];
}

const FINANCING_PATTERNS = [
  "referral",
  "cetelem",
  "sequra",
  "financiera",
  "aplazame",
  "clearpay",
  "klarna",
];

export function isFinancingSuspect(platform: string, slug?: string): boolean {
  const target = `${platform} ${slug ?? ""}`.toLowerCase();
  return FINANCING_PATTERNS.some((pat) => target.includes(pat));
}

export function classifyAttributionRole(
  firstRevenue: number,
  lastRevenue: number,
  firstOrders: number,
  lastOrders: number
): { role: AttributionRole; label: string; description: string } {
  if (firstOrders < 10 && lastOrders < 10) {
    return {
      role: "low_data",
      label: "Pocos datos",
      description: "Muestra pequeña (<10 pedidos); no representativo para decisiones de inversión",
    };
  }

  const delta = lastRevenue - firstRevenue;
  const base = firstRevenue > 0 ? firstRevenue : 1;
  const pctDelta = (delta / base) * 100;

  if (Math.abs(pctDelta) < 5) {
    return {
      role: "neutral",
      label: "Neutral",
      description: "Comportamiento equilibrado entre captación y conversión final",
    };
  }

  if (delta < 0) {
    return {
      role: "originator",
      label: "Origina",
      description: "Atrae más facturación en primer contacto de la que se cierra directamente desde él",
    };
  }

  return {
    role: "closer",
    label: "Cierra",
    description: "Cierra más facturación en última interacción de la que genera como primer contacto",
  };
}

export function enrichAttributionRows(
  rows: readonly PlatformAttributionRow[]
): EnrichedAttributionRow[] {
  return rows.map((r) => {
    const classification = classifyAttributionRole(
      r.firstTouchRevenue,
      r.lastTouchRevenue,
      r.firstTouchOrders,
      r.lastTouchOrders
    );
    const netRevenueDelta = Number((r.lastTouchRevenue - r.firstTouchRevenue).toFixed(2));
    const base = r.firstTouchRevenue > 0 ? r.firstTouchRevenue : 1;
    const netRevenueDeltaPct = Number(((netRevenueDelta / base) * 100).toFixed(1));

    return {
      ...r,
      role: classification.role,
      roleLabel: classification.label,
      netRevenueDelta,
      netRevenueDeltaPct,
      isFinancingSuspect: isFinancingSuspect(r.platform, r.slug),
    };
  });
}

export function generateAttributionExecutive(
  rows: readonly EnrichedAttributionRow[],
  crossFlow?: readonly AttributionCrossFlowRow[]
): AttributionExecutiveReport {
  if (rows.length === 0) {
    return {
      totalFirstRevenue: 0,
      totalLastRevenue: 0,
      topOriginator: null,
      topCloser: null,
      financingAlert: null,
      headline: "Sin datos de atribución en el periodo seleccionado.",
      insights: [
        "No se registran pedidos cobrados con tracking de plataforma en este rango de fechas.",
      ],
    };
  }

  const totalFirstRevenue = rows.reduce((acc, r) => acc + r.firstTouchRevenue, 0);
  const totalLastRevenue = rows.reduce((acc, r) => acc + r.lastTouchRevenue, 0);

  // 1. Top originator (highest positive lost volume: firstTouchRevenue - lastTouchRevenue)
  let topOriginator: AttributionExecutiveReport["topOriginator"] = null;
  const originators = rows
    .filter((r) => r.role === "originator")
    .map((r) => ({
      platform: r.platform,
      firstRevenue: r.firstTouchRevenue,
      lastRevenue: r.lastTouchRevenue,
      deltaLostEur: r.firstTouchRevenue - r.lastTouchRevenue,
      firstSharePct:
        totalFirstRevenue > 0 ? (r.firstTouchRevenue / totalFirstRevenue) * 100 : 0,
      lastSharePct:
        totalLastRevenue > 0 ? (r.lastTouchRevenue / totalLastRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.deltaLostEur - a.deltaLostEur);

  if (originators[0]) {
    topOriginator = originators[0];
  }

  // 2. Top closer (highest net gain: lastTouchRevenue - firstTouchRevenue)
  let topCloser: AttributionExecutiveReport["topCloser"] = null;
  const closers = rows
    .filter((r) => r.role === "closer" && !r.isFinancingSuspect)
    .map((r) => ({
      platform: r.platform,
      firstRevenue: r.firstTouchRevenue,
      lastRevenue: r.lastTouchRevenue,
      netGainEur: r.lastTouchRevenue - r.firstTouchRevenue,
      gainPct: r.netRevenueDeltaPct,
    }))
    .sort((a, b) => b.netGainEur - a.netGainEur);

  if (closers[0]) {
    topCloser = closers[0];
  }

  // 3. Financing referral detection
  let financingAlert: AttributionExecutiveReport["financingAlert"] = null;
  const financingRow = rows.find(
    (r) => r.isFinancingSuspect && r.lastTouchRevenue > r.firstTouchRevenue + 1000
  );
  if (financingRow) {
    financingAlert = {
      platform: financingRow.platform,
      firstRevenue: financingRow.firstTouchRevenue,
      lastRevenue: financingRow.lastTouchRevenue,
      excessEur: financingRow.lastTouchRevenue - financingRow.firstTouchRevenue,
    };
  }

  // Headline & Insights formulation
  const insights: string[] = [];
  let headline = "Atribución equilibrada entre canales de captación y cierre.";

  if (topOriginator) {
    const shareFirstFormatted = topOriginator.firstSharePct.toFixed(1);
    const shareLastFormatted = topOriginator.lastSharePct.toFixed(1);
    const lostEurFormatted = formatEur(topOriginator.deltaLostEur, true);

    headline = `${topOriginator.platform} concentra el ${shareFirstFormatted}% de la captación inicial, pero solo el ${shareLastFormatted}% del cierre directo.`;

    insights.push(
      `Aproximadamente ${lostEurFormatted} que ${topOriginator.platform} introduce a la web terminan comprándose desde otro canal (Directo, Orgánico o pasarela). Medir este canal únicamente por Last-Touch infravalora gravemente su aportación comercial real.`
    );
  }

  if (financingAlert) {
    const excessFormatted = formatEur(financingAlert.excessEur, true);
    insights.push(
      `El canal "${financingAlert.platform}" concentra ${excessFormatted} más en última interacción que en entrada. Este patrón apunta a retornos técnicos desde pasarelas de pago o entidades de crédito (p. ej. Cetelem/SeQura), por lo que no debe considerarse un canal de captación invertible.`
    );
  }

  if (topCloser) {
    const gainFormatted = formatEur(topCloser.netGainEur, true);
    insights.push(
      `"${topCloser.platform}" es el principal cerrador neto (+${gainFormatted}): capitaliza la demanda atraída por otros canales gracias a la retención de marca y el posicionamiento SEO.`
    );
  }

  // Check cross-flow assistance insights if available
  if (crossFlow && crossFlow.length > 0 && topOriginator) {
    const originatorSlug = topOriginator.platform.toLowerCase();
    const transitionsFromOriginator = crossFlow.filter(
      (cf) => cf.fromPlatform.toLowerCase() === originatorSlug && cf.toPlatform.toLowerCase() !== originatorSlug
    );
    if (transitionsFromOriginator.length > 0) {
      const mainDestination = transitionsFromOriginator[0];
      if (mainDestination) {
        insights.push(
          `En el recorrido asistido, los clientes de ${topOriginator.platform} que cambian de canal antes de pagar migran principalmente a "${mainDestination.toPlatform}" (${mainDestination.orders} pedidos, ${formatEur(mainDestination.revenue, true)}).`
        );
      }
    }
  }

  return {
    totalFirstRevenue,
    totalLastRevenue,
    topOriginator,
    topCloser,
    financingAlert,
    headline,
    insights,
  };
}
