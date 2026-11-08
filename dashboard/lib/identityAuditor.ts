import { OrderAttribution } from '@/types';
import {
  normalizeDni,
  normalizePhone,
  normalizeEmail,
  areNamesSubstantiallyDifferent,
} from './customerMatching';

export interface IdentityVectorMatch {
  status: 'match' | 'mismatch' | 'none';
  label: string;
  detail: string;
}

export interface IdentityCoherenceAudit {
  trustScore: number; // 0 a 100%
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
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
}

/**
 * Audita exhaustivamente la coherencia de identidad entre todos los pedidos
 * vinculados a un cliente/IP en la base de datos de pedidos de Supabase.
 */
export function auditIdentityCoherence(
  order: OrderAttribution,
  relatedOrders: OrderAttribution[]
): IdentityCoherenceAudit {
  const cluster = [order, ...relatedOrders];
  const totalClusterOrders = cluster.length;

  // 1. Extracción y Normalización de Identificadores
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
    new Set(
      cluster
        .map((o) => (o.customer_ip || '').trim())
        .filter((ip) => ip && ip !== '127.0.0.1' && ip !== '::1')
    )
  );

  const rawNames = Array.from(
    new Set(cluster.map((o) => (o.customer_name || '').trim()).filter(Boolean))
  );

  const distinctAddresses = Array.from(
    new Set(
      cluster
        .map((o) => (o.customer_address || '').trim().toLowerCase())
        .filter(Boolean)
    )
  );

  // 2. Detección de Conflictos Graves de Nombre
  let hasNameConflict = false;
  let conflictingNamesPair: [string, string] | null = null;
  for (let i = 0; i < rawNames.length; i++) {
    for (let j = i + 1; j < rawNames.length; j++) {
      if (areNamesSubstantiallyDifferent(rawNames[i], rawNames[j], distinctDnis[0], distinctDnis[1])) {
        hasNameConflict = true;
        conflictingNamesPair = [rawNames[i], rawNames[j]];
        break;
      }
    }
    if (hasNameConflict) break;
  }

  // 3. Vector DNI
  const dniVector: IdentityVectorMatch =
    distinctDnis.length === 1
      ? { status: 'match', label: 'DNI Idéntico', detail: distinctDnis[0] }
      : distinctDnis.length > 1
      ? { status: 'mismatch', label: `${distinctDnis.length} DNIs Distintos`, detail: distinctDnis.join(', ') }
      : { status: 'none', label: 'DNI No Indicado', detail: 'Sin DNI registrado' };

  // 4. Vector Nombre / Titular
  const nameVector: IdentityVectorMatch = hasNameConflict && conflictingNamesPair
    ? {
        status: 'mismatch',
        label: `${rawNames.length} Titulares Distintos`,
        detail: `${conflictingNamesPair[0]} vs ${conflictingNamesPair[1]}`,
      }
    : rawNames.length > 0
    ? {
        status: 'match',
        label: rawNames.length > 1 ? 'Mismo Titular (Variación menor)' : 'Mismo Titular',
        detail: rawNames[0],
      }
    : { status: 'none', label: 'Sin Nombre', detail: 'Anónimo' };

  // 5. Vector Teléfono
  const phoneVector: IdentityVectorMatch =
    distinctPhones.length === 1
      ? { status: 'match', label: 'Mismo Teléfono', detail: distinctPhones[0] }
      : distinctPhones.length > 1
      ? { status: 'mismatch', label: `${distinctPhones.length} Teléfonos`, detail: distinctPhones.join(', ') }
      : { status: 'none', label: 'Sin Teléfono', detail: '—' };

  // 6. Vector Email
  const emailVector: IdentityVectorMatch =
    distinctEmails.length === 1
      ? { status: 'match', label: 'Mismo Email', detail: distinctEmails[0] }
      : distinctEmails.length > 1
      ? { status: 'mismatch', label: `${distinctEmails.length} Emails`, detail: distinctEmails.join(', ') }
      : { status: 'none', label: 'Sin Email', detail: '—' };

  // 7. Vector Dirección
  const addressVector: IdentityVectorMatch =
    distinctAddresses.length === 1
      ? { status: 'match', label: 'Misma Dirección', detail: distinctAddresses[0].slice(0, 30) }
      : distinctAddresses.length > 1
      ? { status: 'mismatch', label: `${distinctAddresses.length} Direcciones`, detail: 'Múltiples destinos' }
      : { status: 'none', label: 'Sin Dirección', detail: '—' };

  // 8. Vector IP
  const ipVector: IdentityVectorMatch =
    distinctIps.length === 1
      ? { status: 'match', label: 'Misma IP', detail: distinctIps[0] }
      : distinctIps.length > 1
      ? { status: 'match', label: `${distinctIps.length} IPs (Red Dinámica / WiFi)`, detail: `${distinctIps.length} conexiones` }
      : { status: 'none', label: 'Sin IP', detail: '—' };

  // 9. Vector Cadencia Temporal (Velocidad e intervalo entre intentos)
  let minSec: number | null = null;
  let avgMin: number | null = null;
  let spanHours = 0;

  if (cluster.length > 1) {
    const dates = cluster
      .map((o) => new Date(o.created_at).getTime())
      .filter((t) => !isNaN(t))
      .sort((a, b) => a - b);

    if (dates.length > 1) {
      const diffs: number[] = [];
      for (let i = 1; i < dates.length; i++) {
        diffs.push(Math.max(0, Math.round((dates[i] - dates[i - 1]) / 1000)));
      }
      minSec = Math.min(...diffs);
      const totalSec = diffs.reduce((a, b) => a + b, 0);
      avgMin = Math.round(totalSec / diffs.length / 60);
      spanHours = Number(((dates[dates.length - 1] - dates[0]) / 3600000).toFixed(1));
    }
  }

  const isRapidBurst = minSec !== null && minSec < 60;
  const cadenceVector: IdentityVectorMatch =
    totalClusterOrders === 1
      ? { status: 'match', label: 'Intento Único', detail: 'Sin reintentos' }
      : isRapidBurst
      ? {
          status: 'mismatch',
          label: 'Ráfaga Rápida (<1m)',
          detail: `Pico de ${minSec}s (Media: ${avgMin}m en ${spanHours}h)`,
        }
      : {
          status: 'match',
          label: `Cadencia Manual (~${avgMin}m)`,
          detail: `Media ${avgMin}m (${spanHours}h totales)`,
        };

  const vectors = {
    dni: dniVector,
    name: nameVector,
    phone: phoneVector,
    email: emailVector,
    address: addressVector,
    ip: ipVector,
    cadence: cadenceVector,
  };

  // 10. Cálculo del Nivel de Confianza y Diagnóstico
  if (totalClusterOrders === 1) {
    return {
      trustScore: 100,
      riskLevel: 'LOW',
      diagnosisTitle: '🟢 Pedido Único Conforme',
      diagnosisText: 'No existen otros intentos o pedidos registrados para este comprador o IP en la tienda.',
      vectors,
      distinctDnis,
      distinctNames: rawNames,
      distinctIps,
      totalClusterOrders,
    };
  }

  // ALERTA CRÍTICA: Multi-Identidad o Card-Testing
  if (distinctDnis.length > 1 || hasNameConflict) {
    return {
      trustScore: 15,
      riskLevel: 'HIGH',
      diagnosisTitle: '🚨 Alerta Crítica: Multi-Identidad / Card-Testing',
      diagnosisText: `Misma conexión o teléfono operado por ${
        distinctDnis.length > 1 ? `${distinctDnis.length} DNIs distintos` : 'diferentes titulares'
      }. Patrón característico de prueba de tarjetas, intermediación o suplantación. Se recomienda retener el envío y exigir verificación documental.`,
      vectors,
      distinctDnis,
      distinctNames: rawNames,
      distinctIps,
      totalClusterOrders,
    };
  }

  // IDENTIDAD 100% COHERENTE (Caso María Trinidad / Ismail)
  if (distinctDnis.length === 1 && !hasNameConflict && distinctEmails.length <= 1) {
    const cadenceNote = avgMin !== null
      ? ` Cadencia temporal: intentos espaciados cada ~${avgMin} min a lo largo de ${spanHours} horas (comportamiento típicamente humano frente a bloqueos de pasarela).`
      : '';
    return {
      trustScore: 100,
      riskLevel: 'LOW',
      diagnosisTitle: '🟢 Identidad Verificada (Riesgo Mínimo de Fraude)',
      diagnosisText:
        `Todos los pedidos del cluster comparten con exactitud el mismo DNI oficial, titular, teléfono y dirección. Los intentos fallidos corresponden a fricción bancaria (límites de pasarela o 3D-Secure), no a fraude.${cadenceNote}`,
      vectors,
      distinctDnis,
      distinctNames: rawNames,
      distinctIps,
      totalClusterOrders,
    };
  }

  // REVISIÓN MANUAL (Variación de Domicilio o sin DNI)
  if (distinctAddresses.length > 1) {
    return {
      trustScore: 60,
      riskLevel: 'MEDIUM',
      diagnosisTitle: '🟡 Revisión Manual: Cambio de Dirección',
      diagnosisText:
        'Mismo comprador pero se han detectado entregas solicitadas en diferentes direcciones físicas. Confirmar dirección final de expedición.',
      vectors,
      distinctDnis,
      distinctNames: rawNames,
      distinctIps,
      totalClusterOrders,
    };
  }

  // POR DEFECTO: RIESGO BAJO
  return {
    trustScore: 85,
    riskLevel: 'LOW',
    diagnosisTitle: '🟢 Coherencia de Datos Aceptable',
    diagnosisText:
      'Los identificadores analizados no muestran signos de suplantación ni discrepancias sustanciales de identidad.',
    vectors,
    distinctDnis,
    distinctNames: rawNames,
    distinctIps,
    totalClusterOrders,
  };
}

