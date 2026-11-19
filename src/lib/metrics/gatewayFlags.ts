import type { GatewayMetricRow } from "./orderMetrics.ts";

export type GatewayFlagKind = "bad" | "pend" | "warn" | "mute" | "ok";

export interface GatewayFlag {
  label: string;
  kind: GatewayFlagKind;
}

export function computeGatewayFlags(gw: GatewayMetricRow): GatewayFlag[] {
  const flags: GatewayFlag[] = [];

  if (gw.totalAttempts < 30) {
    flags.push({ label: "Muestra pequeña", kind: "mute" });
  } else {
    if (gw.approvalRatePct < 30) {
      flags.push({ label: "Aprobación crítica", kind: "bad" });
    }
    if (gw.pendingRatePct > 30) {
      flags.push({ label: "Muchos pendientes", kind: "pend" });
    }
  }

  if (gw.estimatedFeesEur === 0 && gw.paidRevenue > 0) {
    flags.push({ label: "Tasa sin configurar", kind: "warn" });
  }

  if (flags.length === 0) {
    flags.push({ label: "Sin alertas", kind: "ok" });
  }

  return flags;
}

export function isGatewayHot(gw: GatewayMetricRow): boolean {
  return gw.totalAttempts >= 30 && gw.approvalRatePct < 30;
}
