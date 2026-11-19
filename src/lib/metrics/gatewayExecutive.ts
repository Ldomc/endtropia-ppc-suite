import { formatEur } from "../format.ts";
import type { GatewayMetricRow } from "./orderMetrics.ts";

export interface GatewayExecutiveReport {
  primary: string;
  secondary?: string;
  decision?: string;
  totalAttempts: number;
  totalPaidRevenue: number;
  totalTrappedRevenue: number;
  globalApprovalPct: number;
  totalEstimatedFees: number;
}

export function generateGatewayExecutiveReport(
  gateways: readonly GatewayMetricRow[]
): GatewayExecutiveReport {
  if (gateways.length === 0) {
    return {
      primary: "Sin datos de pasarelas registrados en la ventana temporal seleccionada.",
      decision: "Prueba a seleccionar un periodo con más pedidos en el selector superior.",
      totalAttempts: 0,
      totalPaidRevenue: 0,
      totalTrappedRevenue: 0,
      globalApprovalPct: 0,
      totalEstimatedFees: 0,
    };
  }

  let totalAttempts = 0;
  let totalPaidOrders = 0;
  let totalPaidRevenue = 0;
  let totalTrappedRevenue = 0;
  let totalEstimatedFees = 0;

  for (const gw of gateways) {
    totalAttempts += gw.totalAttempts;
    totalPaidOrders += gw.paidOrders;
    totalPaidRevenue += gw.paidRevenue;
    totalTrappedRevenue += gw.trappedRevenue;
    totalEstimatedFees += gw.estimatedFeesEur;
  }

  const globalApprovalPct =
    totalAttempts > 0 ? (totalPaidOrders / totalAttempts) * 100 : 0;

  // 1. Identify gateway with highest trapped (uncollected) revenue
  const sortedByTrapped = [...gateways].sort(
    (a, b) => b.trappedRevenue - a.trappedRevenue
  );
  const worstTrapped = sortedByTrapped[0];

  let primary: string;
  if (totalTrappedRevenue > totalPaidRevenue && worstTrapped && worstTrapped.trappedRevenue > 0) {
    const trappedSharePct =
      totalTrappedRevenue > 0
        ? (worstTrapped.trappedRevenue / totalTrappedRevenue) * 100
        : 0;
    primary = `Hay más dinero sin cobrar (${formatEur(totalTrappedRevenue)}) que cobrado (${formatEur(totalPaidRevenue)}). ${worstTrapped.label} concentra el ${trappedSharePct.toFixed(1)}% de ese capital, con una aprobación de solo el ${worstTrapped.approvalRatePct.toFixed(1)}%. Es la primera pasarela a auditar.`;
  } else if (worstTrapped && worstTrapped.trappedRevenue > 0) {
    const trappedSharePct = (worstTrapped.trappedRevenue / totalTrappedRevenue) * 100;
    primary = `Se han cobrado ${formatEur(totalPaidRevenue)} con una aprobación global del ${globalApprovalPct.toFixed(1)}%. ${worstTrapped.label} retiene ${formatEur(worstTrapped.trappedRevenue)} (${trappedSharePct.toFixed(1)}% del capital sin cobrar).`;
  } else {
    primary = `Rendimiento óptimo de cobro: el 100% del capital intentado (${formatEur(totalPaidRevenue)}) ha sido aprobado sin fricción ni capital bloqueado.`;
  }

  // 2. Identify gateways with pending friction
  const sortedByPendingRate = [...gateways]
    .filter((g) => g.totalAttempts >= 2 && g.pendingOrders > 0)
    .sort((a, b) => b.pendingRatePct - a.pendingRatePct);
  const worstPending = sortedByPendingRate[0];

  let secondary: string | undefined;
  if (worstPending && worstPending.pendingRatePct >= 20) {
    secondary = `${worstPending.label} tiene ${worstPending.pendingOrders} pagos pendientes (${worstPending.pendingRatePct.toFixed(1)}%) y ${formatEur(worstPending.trappedRevenue)} en espera. Confirma si es un retraso normal de liquidación o carritos abandonados.`;
  }

  // 3. Check for unconfigured fee rates
  const unconfiguredGateways = gateways.filter(
    (g) => g.paidRevenue > 0 && g.estimatedFeesEur === 0
  );

  let decision: string | undefined;
  if (unconfiguredGateways.length > 0) {
    const names = unconfiguredGateways.map((g) => g.label).join(", ");
    decision = `${names} figura con 0 € de comisiones pese a registrar cobros: configura sus tasas acordadas en 'Ajustar tasas' para calcular el coste neto real.`;
  } else if (totalPaidRevenue > 0 && totalEstimatedFees > 0) {
    const feeRatio = (totalEstimatedFees / totalPaidRevenue) * 100;
    decision = `El coste medio ponderado en comisiones bancarias se sitúa en el ${feeRatio.toFixed(2)}% sobre la facturación cobrada.`;
  }

  return {
    primary,
    secondary,
    decision,
    totalAttempts,
    totalPaidRevenue,
    totalTrappedRevenue,
    globalApprovalPct,
    totalEstimatedFees,
  };
}
