import type { FraudRadarSummary } from "./fraudRadar.ts";
import type { OrderRecord } from "@/types/domain";
import {
  FAILED_ORDER_STATUSES,
  PAID_ORDER_STATUSES,
} from "../metrics/commissions.ts";

export interface OrderTrustInfo {
  score: number;
  label: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  variant: "success" | "warning" | "destructive";
}

/**
 * Computes a fast Trust Score (0-100) and risk classification for an order,
 * cross-referencing global incident detection and order lifecycle status.
 */
export function computeOrderTrust(
  order: Pick<OrderRecord, "woo_order_id" | "status">,
  radar?: Pick<
    FraudRadarSummary,
    "recentAlerts" | "allIncidentOrderIds" | "allRescueOrderIds"
  > | null
): OrderTrustInfo {
  const wooId = order.woo_order_id;

  if (radar?.recentAlerts) {
    const alert = radar.recentAlerts.find((a) => a.orderIds.includes(wooId));
    if (alert) {
      if (alert.type === "IDENTITY_MISMATCH") {
        return {
          score: 15,
          label: "Multi-ID",
          riskLevel: "HIGH",
          variant: "destructive",
        };
      }
      if (alert.type === "BOT_ATTACK") {
        return {
          score: 35,
          label: "Ráfaga IP",
          riskLevel: "HIGH",
          variant: "destructive",
        };
      }
      if (alert.type === "FRICTION") {
        return {
          score: 60,
          label: "Fricción",
          riskLevel: "MEDIUM",
          variant: "warning",
        };
      }
    }
  }

  if (radar?.allRescueOrderIds?.includes(wooId)) {
    return {
      score: 70,
      label: "Rescate",
      riskLevel: "MEDIUM",
      variant: "warning",
    };
  }

  const s = order.status.toLowerCase();
  if (FAILED_ORDER_STATUSES.has(s)) {
    return {
      score: 75,
      label: "Fallido",
      riskLevel: "MEDIUM",
      variant: "warning",
    };
  }

  if (PAID_ORDER_STATUSES.has(s)) {
    return {
      score: 100,
      label: "Conforme",
      riskLevel: "LOW",
      variant: "success",
    };
  }

  return {
    score: 90,
    label: "Pendiente",
    riskLevel: "LOW",
    variant: "success",
  };
}
