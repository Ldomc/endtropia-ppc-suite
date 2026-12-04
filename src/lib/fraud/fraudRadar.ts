import { PAID_ORDER_STATUSES } from "../metrics/commissions.ts";
import {
  areNamesSubstantiallyDifferent,
  getCustomerMatch,
  isPublicIp,
  normalizeDni,
  normalizeEmail,
  normalizePhone,
  type FraudOrderInput,
} from "./identityMatching.ts";

export interface FraudIncident {
  type: "BOT_ATTACK" | "FRICTION" | "IDENTITY_MISMATCH";
  title: string;
  orderIds: number[];
  amount: number;
}

export interface FraudRadarSummary {
  totalOrders: number;
  failedCount: number;
  cancelledCount: number;
  failedRevenue: number;
  rejectionRatePct: number;
  rescueCount: number;
  incidentsCount: number;
  allRescueOrderIds: number[];
  allIncidentOrderIds: number[];
  recentAlerts: FraudIncident[];
}

const MARKETPLACE_ORIGIN_TOKENS = [
  "pccomponentes",
  "mediamarkt",
  "kuantokusta",
  "backmarket",
  "carrefour",
  "phonehouse",
  "worten",
  "fnac",
  "elcorteingles",
  "el corte ingles",
  "conforama",
  "decathlon",
  "pixmania",
  "mirakl",
  "amazon",
  "temu",
  "aliexpress",
  "shein",
  "wallapop",
] as const;

export function isMarketplaceOriginOrder(order: FraudOrderInput): boolean {
  const fields = [order.first_platform, order.last_platform, order.payment_method]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  return fields.some((val) =>
    MARKETPLACE_ORIGIN_TOKENS.some((token) => val.includes(token))
  );
}

function isFailedOrCancelled(status: string): boolean {
  const s = status.toLowerCase();
  return s === "failed" || s === "cancelled";
}

function hasIdentityConflict(
  list: readonly FraudOrderInput[]
): { conflict: boolean; label: string } {
  const dnis = Array.from(
    new Set(list.map((o) => normalizeDni(o.customer_dni)).filter((d) => d.length >= 6))
  );
  if (dnis.length > 1) {
    return { conflict: true, label: `${dnis.length} DNIs distintos` };
  }

  const namedOrders = list.filter((o) => Boolean((o.customer_name ?? "").trim()));
  const distinctNames = new Set(namedOrders.map((o) => (o.customer_name ?? "").trim()));
  for (let i = 0; i < namedOrders.length; i++) {
    for (let j = i + 1; j < namedOrders.length; j++) {
      const a = namedOrders[i]!;
      const b = namedOrders[j]!;
      if (areNamesSubstantiallyDifferent(a.customer_name, b.customer_name, a.customer_dni, b.customer_dni)) {
        return { conflict: true, label: `${distinctNames.size} titulares distintos` };
      }
    }
  }
  return { conflict: false, label: "" };
}

export function analyzeStoreFraudRadar(
  rawOrders: readonly FraudOrderInput[]
): FraudRadarSummary {
  // Antifraude & Rescate Comercial apply strictly to direct WooCommerce checkout orders
  const orders = rawOrders.filter((o) => !isMarketplaceOriginOrder(o));
  const totalOrders = orders.length;
  let failedCount = 0;
  let cancelledCount = 0;
  let failedRevenue = 0;

  for (const o of orders) {
    const s = o.status.toLowerCase();
    if (s === "failed" || s === "cancelled") {
      if (s === "failed") failedCount += 1;
      else cancelledCount += 1;
      failedRevenue += Number(o.revenue) || 0;
    }
  }

  // Rule 1: Commercial Rescue (>= 2 failed/cancelled attempts & 0 paid orders)
  const rescueClusters: FraudOrderInput[][] = [];
  const seenRescue = new Set<number>();

  for (const order of orders) {
    if (!isFailedOrCancelled(order.status) || seenRescue.has(order.woo_order_id)) {
      continue;
    }
    const cluster = orders.filter(
      (other) =>
        other.woo_order_id === order.woo_order_id || getCustomerMatch(order, other).match
    );
    for (const item of cluster) seenRescue.add(item.woo_order_id);

    const hasPaid = cluster.some((c) => PAID_ORDER_STATUSES.has(c.status.toLowerCase()));
    const failedOrders = cluster.filter((c) => isFailedOrCancelled(c.status));
    const allExcludedFromRescue =
      failedOrders.length > 0 &&
      failedOrders.every((c) => c.lead_status === "fraud" || c.lead_status === "discarded");
    if (!hasPaid && failedOrders.length >= 2 && !allExcludedFromRescue) {
      rescueClusters.push(cluster);
    }
  }

  const incidents: FraudIncident[] = [];
  const ipGroups = new Map<string, FraudOrderInput[]>();
  const emailGroups = new Map<string, FraudOrderInput[]>();
  const phoneGroups = new Map<string, FraudOrderInput[]>();

  for (const o of orders) {
    const ip = isPublicIp(o.customer_ip);
    if (ip) {
      const list = ipGroups.get(ip) ?? [];
      list.push(o);
      ipGroups.set(ip, list);
    }
    const email = normalizeEmail(o.customer_email);
    if (email) {
      const list = emailGroups.get(email) ?? [];
      list.push(o);
      emailGroups.set(email, list);
    }
    const phone = normalizePhone(o.customer_phone);
    if (phone.length >= 8) {
      const list = phoneGroups.get(phone) ?? [];
      list.push(o);
      phoneGroups.set(phone, list);
    }
  }

  // Rule 2: Bot Attack / Card Testing (same public IP >= 4 failed/cancelled)
  for (const [ip, list] of ipGroups) {
    const failed = list.filter((o) => isFailedOrCancelled(o.status));
    if (failed.length >= 4) {
      incidents.push({
        type: "BOT_ATTACK",
        title: `Ráfaga Misma IP (${ip}): ${failed.length} fallos`,
        orderIds: failed.map((o) => o.woo_order_id),
        amount: Number(failed.reduce((s, o) => s + (Number(o.revenue) || 0), 0).toFixed(2)),
      });
    }
  }

  // Rule 3: Critical Customer Friction (same email >= 3 failed & 0 paid)
  for (const [email, list] of emailGroups) {
    const hasPaid = list.some((o) => PAID_ORDER_STATUSES.has(o.status.toLowerCase()));
    const failed = list.filter((o) => isFailedOrCancelled(o.status));
    if (!hasPaid && failed.length >= 3) {
      const ids = failed.map((o) => o.woo_order_id);
      const alreadyTracked = incidents.some((inc) =>
        inc.orderIds.some((id) => ids.includes(id))
      );
      if (!alreadyTracked) {
        incidents.push({
          type: "FRICTION",
          title: `Fricción Cliente (${email}): ${failed.length} reintentos`,
          orderIds: ids,
          amount: Number(failed.reduce((s, o) => s + (Number(o.revenue) || 0), 0).toFixed(2)),
        });
      }
    }
  }

  // Rule 4 (Improved): Critical Multi-Identity by Phone OR Public IP
  for (const [phone, list] of phoneGroups) {
    const check = hasIdentityConflict(list);
    if (check.conflict) {
      incidents.unshift({
        type: "IDENTITY_MISMATCH",
        title: `Multi-Identidad Teléfono (${phone}): ${check.label}`,
        orderIds: list.map((o) => o.woo_order_id),
        amount: Number(list.reduce((s, o) => s + (Number(o.revenue) || 0), 0).toFixed(2)),
      });
    }
  }

  for (const [ip, list] of ipGroups) {
    const check = hasIdentityConflict(list);
    if (check.conflict) {
      const ids = list.map((o) => o.woo_order_id);
      const dup = incidents.some(
        (inc) => inc.type === "IDENTITY_MISMATCH" && inc.orderIds.some((id) => ids.includes(id))
      );
      if (!dup) {
        incidents.unshift({
          type: "IDENTITY_MISMATCH",
          title: `Multi-Identidad IP (${ip}): ${check.label}`,
          orderIds: ids,
          amount: Number(list.reduce((s, o) => s + (Number(o.revenue) || 0), 0).toFixed(2)),
        });
      }
    }
  }

  return {
    totalOrders,
    failedCount,
    cancelledCount,
    failedRevenue: Number(failedRevenue.toFixed(2)),
    rejectionRatePct:
      totalOrders > 0
        ? Number((((failedCount + cancelledCount) / totalOrders) * 100).toFixed(1))
        : 0,
    rescueCount: rescueClusters.length,
    incidentsCount: incidents.length,
    allRescueOrderIds: Array.from(
      new Set(rescueClusters.flatMap((cl) => cl.map((o) => o.woo_order_id)))
    ),
    allIncidentOrderIds: Array.from(
      new Set(incidents.flatMap((inc) => inc.orderIds))
    ),
    recentAlerts: incidents.slice(0, 12),
  };
}
