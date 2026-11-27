// Endtropia Hub — Pure Semantic Stock & Title Reconciliation Auditor (Isla 6B)
// Zero I/O; detects inventory drift, stale reservations, oversell risk, and title/attribute contradictions

import type {
  ReconciliationCategory,
  ReconciliationFinding,
  ReconciliationOverrideInput,
  ReconciliationProductInput,
  ReconciliationReport,
  ReconciliationReservationInput,
  ReconciliationReservationSummary,
  ReconciliationSeverity,
} from "./types.ts";

const SEVERITY_RANK: Record<ReconciliationSeverity, number> = {
  critical: 0,
  warning: 1,
  info: 2,
};

const VALID_EAN_RE = /^(?:\d{8}|\d{12,14})$/;

/** Extracts normalized storage capacity in GB from product titles or WooCommerce attributes. */
export function extractStorageGb(text: string): number | null {
  const clean = text.trim();
  if (!clean) return null;
  const match = clean.match(/\b(1|2|4)\s*tb\b|\b(16|32|64|128|256|512)\s*gb\b/i);
  if (!match) return null;
  if (match[1]) return Number(match[1]) * 1024;
  if (match[2]) return Number(match[2]);
  return null;
}

/** Detects explicit commercial condition intent from product titles while avoiding "como nuevo" traps. */
export function detectTitleConditionIntent(text: string): "new" | "refurbished" | null {
  const lower = text.toLowerCase();
  const hasRefurbCue =
    /\b(reacondicionad[oa]s?|refurbished|seminuev[oa]s?|usad[oa]s?|como\s+nuev[oa]|grado\s*[abc]\+?)\b/i.test(
      lower
    );
  if (hasRefurbCue) return "refurbished";

  const hasNewCue = /\b(nuev[oa]s?|precintad[oa]s?|a\s+estrenar|brand\s+new)\b/i.test(lower);
  if (hasNewCue) return "new";
  return null;
}

function resolveAttributeText(attrs: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = attrs[key];
    if (val != null && String(val).trim().length > 0) return String(val).trim();
  }
  return "";
}

function hasAnyValidEan(product: ReconciliationProductInput): boolean {
  const candidates = [
    product.ean,
    ...Object.entries(product.attributes || {})
      .filter(([k]) => k.toLowerCase().includes("ean") || k === "global_unique_id")
      .map(([, v]) => (v == null ? "" : String(v))),
  ];
  return candidates.some((raw) => VALID_EAN_RE.test(String(raw ?? "").replace(/[\s-]+/g, "")));
}

function detectConditionAttrIntent(product: ReconciliationProductInput): "new" | "refurbished" | null {
  const paEstado = resolveAttributeText(product.attributes || {}, ["pa_estado", "condition"]).toLowerCase();
  if (paEstado) {
    if (/\b(nuevo|new|brand\s+new)\b/i.test(paEstado) && !/como\s+nuevo/i.test(paEstado)) {
      return "new";
    }
    if (/(como\s+nuevo|reacond|usad|buen|excelente|correcto|grado|seminuevo|km0)/i.test(paEstado)) {
      return "refurbished";
    }
  }
  return product.condition === "refurbished" ? "refurbished" : "new";
}

export function analyzeStoreReconciliation(params: {
  storeId: string;
  moduleEnabled: boolean;
  nowIso?: string;
  products: ReconciliationProductInput[];
  overrides: ReconciliationOverrideInput[];
  reservations: ReconciliationReservationInput[];
}): ReconciliationReport {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const nowMs = Date.parse(nowIso);
  const findings: ReconciliationFinding[] = [];
  const totals: Record<ReconciliationSeverity, number> = { critical: 0, warning: 0, info: 0 };
  const byCategory: Record<ReconciliationCategory, number> = {
    stock_status_drift: 0,
    oversell_risk: 0,
    stale_reservation: 0,
    semantic_title_mismatch: 0,
    missing_ean_or_sku: 0,
    channel_sync_error: 0,
  };

  if (!params.moduleEnabled) {
    return {
      storeId: params.storeId,
      moduleEnabled: false,
      generatedAt: nowIso,
      auditedProducts: 0,
      activeReservationsCount: 0,
      staleReservationsCount: 0,
      totals,
      byCategory,
      findings,
      reservations: [],
    };
  }

  const pushFinding = (f: ReconciliationFinding) => {
    findings.push(f);
    totals[f.severity] += 1;
    byCategory[f.category] += 1;
  };

  const productById = new Map(params.products.map((p) => [p.id, p]));
  const overridesByProduct = new Map<string, ReconciliationOverrideInput[]>();
  for (const ov of params.overrides) {
    const arr = overridesByProduct.get(ov.product_id) ?? [];
    arr.push(ov);
    overridesByProduct.set(ov.product_id, arr);
  }

  const activeReservedByProduct = new Map<string, number>();
  const reservationSummaries: ReconciliationReservationSummary[] = [];
  let activeReservationsCount = 0;
  let staleReservationsCount = 0;

  for (const res of params.reservations) {
    if (res.status !== "reserved") continue;
    const prod = productById.get(res.product_id);
    const expMs = Date.parse(res.expires_at);
    const isExpired = Number.isFinite(expMs) && expMs <= nowMs;
    const sku = (prod?.sku || String(prod?.woo_product_id ?? "")).trim() || "—";
    const title = prod?.title ?? "Producto eliminado o no publicado";

    reservationSummaries.push({ ...res, productTitle: title, productSku: sku, isExpired });
    if (isExpired) {
      staleReservationsCount += 1;
      pushFinding({
        id: `stale:${res.id}`,
        productId: res.product_id,
        wooProductId: prod?.woo_product_id ?? 0,
        sku,
        title,
        channelKey: res.channel_key,
        severity: "warning",
        category: "stale_reservation",
        detail: `Reserva temporal caducada (${res.quantity} uds · ${res.channel_key}${res.order_reference ? ` · #${res.order_reference}` : ""}) reteniendo inventario.`,
        suggestedAction: "Liberar la reserva caducada para devolver el stock neto a los feeds.",
        stockQuantity: prod?.stock_quantity ?? 0,
        reservedQuantity: res.quantity,
      });
    } else {
      activeReservationsCount += 1;
      activeReservedByProduct.set(res.product_id, (activeReservedByProduct.get(res.product_id) ?? 0) + res.quantity);
    }
  }

  let auditedProducts = 0;
  for (const p of params.products) {
    if (p.product_type === "variable" || p.status !== "publish") continue;
    auditedProducts += 1;

    const sku = (p.sku || String(p.woo_product_id)).trim();
    const reservedQty = activeReservedByProduct.get(p.id) ?? 0;
    const ovs = overridesByProduct.get(p.id) ?? [];

    if (p.stock_quantity > 0 && p.stock_status === "outofstock") {
      pushFinding({
        id: `drift-out:${p.id}`, productId: p.id, wooProductId: p.woo_product_id, sku, title: p.title, channelKey: null,
        severity: "critical", category: "stock_status_drift",
        detail: `Stock físico = ${p.stock_quantity} uds, pero stock_status es "outofstock" en WooCommerce (stock bloqueado sin vender).`,
        suggestedAction: "Sincronizar estado a 'instock' en WooCommerce o corregir cantidad.",
        stockQuantity: p.stock_quantity, reservedQuantity: reservedQty,
      });
    } else if (p.stock_quantity <= 0 && p.stock_status === "instock") {
      pushFinding({
        id: `drift-in:${p.id}`, productId: p.id, wooProductId: p.woo_product_id, sku, title: p.title, channelKey: null,
        severity: "critical", category: "stock_status_drift",
        detail: `Stock físico = ${p.stock_quantity} uds, pero stock_status sigue en "instock" (riesgo directo de sobreventa).`,
        suggestedAction: "Actualizar stock_status a 'outofstock' o reponer inventario.",
        stockQuantity: p.stock_quantity, reservedQuantity: reservedQty,
      });
    }

    if (reservedQty > p.stock_quantity) {
      pushFinding({
        id: `oversell:${p.id}`, productId: p.id, wooProductId: p.woo_product_id, sku, title: p.title, channelKey: null,
        severity: "critical", category: "oversell_risk",
        detail: `Reservas activas (${reservedQty} uds) superan al stock físico (${p.stock_quantity} uds).`,
        suggestedAction: "Revisar Pedidos Marketplaces y reponer o cancelar reserva excedente.",
        stockQuantity: p.stock_quantity, reservedQuantity: reservedQty,
      });
    } else if (p.stock_quantity > 0 && reservedQty > 0 && p.stock_quantity - reservedQty <= 0) {
      pushFinding({
        id: `depleted:${p.id}`, productId: p.id, wooProductId: p.woo_product_id, sku, title: p.title, channelKey: null,
        severity: "warning", category: "oversell_risk",
        detail: `Las reservas activas (${reservedQty} uds) agotan el 100% del stock disponible (${p.stock_quantity} uds).`,
        suggestedAction: "Vigilar llegada de nuevos pedidos hasta confirmar envío.",
        stockQuantity: p.stock_quantity, reservedQuantity: reservedQty,
      });
    }

    const attrs = p.attributes || {};
    const attrStorageGb = extractStorageGb(
      resolveAttributeText(attrs, ["pa_capacidad", "pa_almacenamiento", "pa_memoria", "capacidad", "storage"])
    );
    const attrCond = detectConditionAttrIntent(p);

    const titlesToCheck: Array<{ text: string; channelKey: string | null }> = [
      { text: p.title, channelKey: null },
      ...ovs.filter((o) => Boolean(o.custom_title?.trim())).map((o) => ({ text: o.custom_title!, channelKey: o.channel_key })),
    ];

    for (const candidate of titlesToCheck) {
      const titleGb = extractStorageGb(candidate.text);
      if (attrStorageGb != null && titleGb != null && attrStorageGb !== titleGb) {
        pushFinding({
          id: `sem-gb:${p.id}:${candidate.channelKey ?? "master"}`,
          productId: p.id, wooProductId: p.woo_product_id, sku, title: candidate.text, channelKey: candidate.channelKey,
          severity: "critical", category: "semantic_title_mismatch",
          detail: `Contradicción de capacidad: el título indica ${titleGb} GB pero el atributo de ficha indica ${attrStorageGb} GB.`,
          suggestedAction: "Unificar capacidad en el título y atributo WooCommerce antes de sincronizar canales.",
          stockQuantity: p.stock_quantity, reservedQuantity: reservedQty,
        });
      }
      const titleCond = detectTitleConditionIntent(candidate.text);
      if (attrCond != null && titleCond != null && attrCond !== titleCond) {
        pushFinding({
          id: `sem-cond:${p.id}:${candidate.channelKey ?? "master"}`,
          productId: p.id, wooProductId: p.woo_product_id, sku, title: candidate.text, channelKey: candidate.channelKey,
          severity: "warning", category: "semantic_title_mismatch",
          detail: `Contradicción de estado: el título sugiere "${titleCond}" pero pa_estado/condición indica "${attrCond}".`,
          suggestedAction: "Revisar el título o el atributo pa_estado para evitar rechazos o devoluciones.",
          stockQuantity: p.stock_quantity, reservedQuantity: reservedQty,
        });
      }
    }

    if (p.stock_quantity > 0 && (!p.sku?.trim() || !hasAnyValidEan(p))) {
      pushFinding({
        id: `id-miss:${p.id}`, productId: p.id, wooProductId: p.woo_product_id, sku, title: p.title, channelKey: null,
        severity: !p.sku?.trim() ? "warning" : "info", category: "missing_ean_or_sku",
        detail: !p.sku?.trim() ? "Producto con stock sin SKU definido en WooCommerce." : "Producto con stock sin EAN válido (8/12/13/14 dígitos).",
        suggestedAction: "Completar SKU/EAN en WooCommerce o en los atributos por canal.",
        stockQuantity: p.stock_quantity, reservedQuantity: reservedQty,
      });
    }

    if (p.stock_quantity > 0 && (p.sync_status === "error" || Boolean(p.last_sync_error))) {
      pushFinding({
        id: `sync-err:${p.id}`, productId: p.id, wooProductId: p.woo_product_id, sku, title: p.title, channelKey: null,
        severity: "warning", category: "channel_sync_error",
        detail: p.last_sync_error || "Error previo de sincronización registrado en catálogo.",
        suggestedAction: "Corregir el motivo indicado (mapeo pa_estado, EAN o precio) y resincronizar.",
        stockQuantity: p.stock_quantity, reservedQuantity: reservedQty,
      });
    }
  }

  findings.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
  reservationSummaries.sort((a, b) => Number(b.isExpired) - Number(a.isExpired));

  return {
    storeId: params.storeId,
    moduleEnabled: true,
    generatedAt: nowIso,
    auditedProducts,
    activeReservationsCount,
    staleReservationsCount,
    totals,
    byCategory,
    findings,
    reservations: reservationSummaries,
  };
}
