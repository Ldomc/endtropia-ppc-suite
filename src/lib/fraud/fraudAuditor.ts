import {
  areNamesSubstantiallyDifferent,
  isPublicIp,
  normalizeDni,
  normalizeEmail,
  normalizePhone,
  type FraudOrderInput,
} from "./identityMatching.ts";

export interface IdentityVectorMatch {
  status: "match" | "mismatch" | "none";
  label: string;
  detail: string;
  items?: string[];
}

export interface IdentityCoherenceAudit {
  trustScore: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  diagnosisTitle: string;
  diagnosisText: string;
  vectors: {
    dni: IdentityVectorMatch;
    name: IdentityVectorMatch;
    phone: IdentityVectorMatch;
    email: IdentityVectorMatch;
    address: IdentityVectorMatch;
    ip: IdentityVectorMatch;
    cadence: IdentityVectorMatch;
  };
  distinctDnis: string[];
  distinctNames: string[];
  distinctIps: string[];
  totalClusterOrders: number;
  isRapidBurst: boolean;
}

export function auditIdentityCoherence(
  order: FraudOrderInput,
  relatedOrders: readonly FraudOrderInput[]
): IdentityCoherenceAudit {
  const cluster = [order, ...relatedOrders];
  const totalClusterOrders = cluster.length;

  const distinctDnis = Array.from(
    new Set(cluster.map((o) => normalizeDni(o.customer_dni)).filter((d) => d.length >= 6))
  );
  const distinctPhones = Array.from(
    new Set(cluster.map((o) => normalizePhone(o.customer_phone)).filter((p) => p.length >= 8))
  );
  const distinctEmails = Array.from(
    new Set(cluster.map((o) => normalizeEmail(o.customer_email)).filter(Boolean))
  );
  const distinctIps = Array.from(
    new Set(cluster.map((o) => isPublicIp(o.customer_ip)).filter((x): x is string => Boolean(x)))
  );
  const rawNames = Array.from(
    new Set(cluster.map((o) => (o.customer_name ?? "").trim()).filter(Boolean))
  );

  const addressMap = new Map<string, string>();
  for (const o of cluster) {
    const parts = [o.customer_address, o.customer_city, o.customer_postcode]
      .map((s) => (s ?? "").trim())
      .filter(Boolean);
    const full = parts.join(", ");
    if (full) {
      const key = full.toLowerCase();
      if (!addressMap.has(key)) addressMap.set(key, full);
    }
  }
  const distinctAddresses = Array.from(addressMap.keys());
  const readableAddresses = Array.from(addressMap.values());

  let hasNameConflict = false;
  let conflictPair: [string, string] | null = null;
  const namedOrders = cluster.filter((o) => Boolean((o.customer_name ?? "").trim()));
  for (let i = 0; i < namedOrders.length && !hasNameConflict; i++) {
    for (let j = i + 1; j < namedOrders.length; j++) {
      const a = namedOrders[i]!;
      const b = namedOrders[j]!;
      if (areNamesSubstantiallyDifferent(a.customer_name, b.customer_name, a.customer_dni, b.customer_dni)) {
        hasNameConflict = true;
        conflictPair = [(a.customer_name ?? "").trim(), (b.customer_name ?? "").trim()];
        break;
      }
    }
  }

  let minSec: number | null = null;
  let avgMin: number | null = null;
  let spanHours = 0;
  if (cluster.length > 1) {
    const times = cluster
      .map((o) => Date.parse(o.ordered_at))
      .filter((t) => !Number.isNaN(t))
      .sort((a, b) => a - b);
    if (times.length > 1) {
      const diffs: number[] = [];
      for (let i = 1; i < times.length; i++) {
        diffs.push(Math.max(0, Math.round(((times[i] ?? 0) - (times[i - 1] ?? 0)) / 1000)));
      }
      minSec = Math.min(...diffs);
      avgMin = Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length / 60);
      spanHours = Number((((times[times.length - 1] ?? 0) - (times[0] ?? 0)) / 3_600_000).toFixed(1));
    }
  }

  // Approved improvement: rapid burst (<60s across >=3 attempts) triggers cadence risk penalty.
  const isRapidBurst = minSec !== null && minSec < 60 && totalClusterOrders >= 3;

  const vectors = {
    dni:
      distinctDnis.length === 1
        ? { status: "match" as const, label: "DNI Idéntico", detail: distinctDnis[0] ?? "", items: distinctDnis }
        : distinctDnis.length > 1
          ? { status: "mismatch" as const, label: `${distinctDnis.length} DNIs Distintos`, detail: distinctDnis.join(", "), items: distinctDnis }
          : { status: "none" as const, label: "DNI No Indicado", detail: "Sin DNI registrado" },
    name:
      hasNameConflict && conflictPair
        ? { status: "mismatch" as const, label: `${rawNames.length} Titulares Distintos`, detail: `${conflictPair[0]} vs ${conflictPair[1]}`, items: rawNames }
        : rawNames.length > 0
          ? { status: "match" as const, label: rawNames.length > 1 ? "Mismo Titular (variación menor)" : "Mismo Titular", detail: rawNames[0] ?? "", items: rawNames }
          : { status: "none" as const, label: "Sin Nombre", detail: "Anónimo" },
    phone:
      distinctPhones.length === 1
        ? { status: "match" as const, label: "Mismo Teléfono", detail: distinctPhones[0] ?? "", items: distinctPhones }
        : distinctPhones.length > 1
          ? { status: "mismatch" as const, label: `${distinctPhones.length} Teléfonos`, detail: distinctPhones.join(", "), items: distinctPhones }
          : { status: "none" as const, label: "Sin Teléfono", detail: "—" },
    email:
      distinctEmails.length === 1
        ? { status: "match" as const, label: "Mismo Email", detail: distinctEmails[0] ?? "", items: distinctEmails }
        : distinctEmails.length > 1
          ? { status: "mismatch" as const, label: `${distinctEmails.length} Emails`, detail: distinctEmails.join(", "), items: distinctEmails }
          : { status: "none" as const, label: "Sin Email", detail: "—" },
    address:
      distinctAddresses.length === 1
        ? {
            status: "match" as const,
            label: "Misma Dirección",
            detail: (readableAddresses[0] ?? "").slice(0, 36),
            items: readableAddresses,
          }
        : distinctAddresses.length > 1
          ? {
              status: "mismatch" as const,
              label: `${distinctAddresses.length} Direcciones`,
              detail: "Múltiples destinos",
              items: readableAddresses,
            }
          : { status: "none" as const, label: "Sin Dirección", detail: "—" },
    ip:
      distinctIps.length === 1
        ? { status: "match" as const, label: "Misma IP", detail: distinctIps[0] ?? "", items: distinctIps }
        : distinctIps.length > 1
          ? { status: "match" as const, label: `${distinctIps.length} IPs (red dinámica)`, detail: `${distinctIps.length} conexiones`, items: distinctIps }
          : { status: "none" as const, label: "Sin IP", detail: "—" },
    cadence:
      totalClusterOrders === 1
        ? { status: "match" as const, label: "Intento Único", detail: "Sin reintentos" }
        : minSec !== null && minSec < 60
          ? { status: "mismatch" as const, label: "Ráfaga Rápida (<1m)", detail: `Mín. ${minSec}s (media ${avgMin ?? 0}m en ${spanHours}h)` }
          : { status: "match" as const, label: `Cadencia Manual (~${avgMin ?? 0}m)`, detail: `Media ${avgMin ?? 0}m (${spanHours}h totales)` },
  };

  const base = { vectors, distinctDnis, distinctNames: rawNames, distinctIps, totalClusterOrders, isRapidBurst };

  if (totalClusterOrders === 1) {
    return {
      ...base,
      trustScore: 100,
      riskLevel: "LOW",
      diagnosisTitle: "Pedido Único Conforme",
      diagnosisText: "No existen otros intentos registrados para este comprador o IP en la tienda.",
    };
  }

  if (distinctDnis.length > 1 || hasNameConflict) {
    return {
      ...base,
      trustScore: 15,
      riskLevel: "HIGH",
      diagnosisTitle: "Alerta Crítica: Multi-Identidad / Card-Testing",
      diagnosisText: `Mismo teléfono o IP operado por ${distinctDnis.length > 1 ? `${distinctDnis.length} DNIs distintos` : "titulares diferentes"}. Retener envío y exigir verificación documental.`,
    };
  }

  if (isRapidBurst) {
    return {
      ...base,
      trustScore: 55,
      riskLevel: "MEDIUM",
      diagnosisTitle: "Revisión Manual: Ráfaga Rápida (<60s)",
      diagnosisText: `Se detectaron ${totalClusterOrders} intentos con intervalo mínimo de ${minSec}s. Aunque la identidad coincide, revisar posible script o prueba de tarjetas antes de enviar.`,
    };
  }

  if (distinctAddresses.length > 1) {
    return {
      ...base,
      trustScore: 60,
      riskLevel: "MEDIUM",
      diagnosisTitle: "Revisión Manual: Cambio de Dirección",
      diagnosisText: "Mismo comprador con entregas solicitadas en distintas direcciones físicas. Confirmar dirección antes de expedir.",
    };
  }

  if (distinctPhones.length > 1) {
    return {
      ...base,
      trustScore: 65,
      riskLevel: "MEDIUM",
      diagnosisTitle: "Revisión Manual: Múltiples Teléfonos",
      diagnosisText: "Mismo comprador utilizando distintos números de teléfono en sus intentos. Verificar identidad antes de expedir.",
    };
  }

  if (distinctDnis.length === 1 && distinctEmails.length <= 1) {
    return {
      ...base,
      trustScore: 100,
      riskLevel: "LOW",
      diagnosisTitle: "Identidad Verificada (Fricción Bancaria)",
      diagnosisText: "Todos los intentos comparten el mismo DNI, titular, dirección y email con cadencia humana. Candidato limpio a rescate comercial.",
    };
  }

  return {
    ...base,
    trustScore: 85,
    riskLevel: "LOW",
    diagnosisTitle: "Coherencia de Datos Aceptable",
    diagnosisText: "Los identificadores no muestran señales de suplantación ni discrepancias críticas.",
  };
}
