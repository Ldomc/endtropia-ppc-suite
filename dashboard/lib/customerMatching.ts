import { OrderAttribution } from '@/types';

export interface CustomerMatchResult {
  match: boolean;
  signal?: 'ip' | 'email' | 'phone' | 'dni' | 'name';
  detail?: string;
}

export interface CustomerAttemptsSummary {
  totalAttempts: number;
  failedAttempts: number;
  hasCompleted: boolean;
  succeededOrder?: OrderAttribution;
  isBotBurst: boolean;
  isRescueCandidate: boolean;
  matchSignal?: string;
  clusterOrders: OrderAttribution[];
}

/**
 * Normaliza un teléfono extrayendo solo dígitos y quedándose con los últimos 9 dígitos
 * (estándar móvil/fijo nacional sin prefijo internacional).
 */
export function normalizePhone(phone?: string | null): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 9 ? digits.slice(-9) : digits;
}

/**
 * Normaliza un DNI/NIE/NIF en mayúsculas y sin espacios ni guiones.
 */
export function normalizeDni(dni?: string | null): string {
  if (!dni) return '';
  return dni.trim().toUpperCase().replace(/[\s-]/g, '');
}

/**
 * Normaliza un email en minúsculas y sin espacios.
 */
export function normalizeEmail(email?: string | null): string {
  if (!email) return '';
  return email.trim().toLowerCase();
}

/**
 * Normaliza un nombre quitando tildes y caracteres especiales para comparaciones fonéticas/ortográficas.
 */
export function normalizeName(name?: string | null): string {
  if (!name) return '';
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Determina si dos nombres de cliente son sustancialmente diferentes
 * (p. ej. "Steve Carrieri" vs "Jordi Francesc Meste"), o si son la misma persona
 * con una errata, tilde o segundo apellido omitido (p. ej. "Miriam Ramos" vs "Miriam Ramos Marín").
 */
export function areNamesSubstantiallyDifferent(
  nameA?: string | null,
  nameB?: string | null,
  dniA?: string | null,
  dniB?: string | null
): boolean {
  const normA = normalizeName(nameA);
  const normB = normalizeName(nameB);
  if (!normA || !normB) return false;
  if (normA === normB) return false;

  // Si ambos tienen DNI y es idéntico, legalmente es la misma persona
  const cleanDniA = normalizeDni(dniA);
  const cleanDniB = normalizeDni(dniB);
  if (cleanDniA && cleanDniB && cleanDniA.length >= 6 && cleanDniA === cleanDniB) {
    return false;
  }

  const wordsA = normA.split(/\s+/).filter(w => w.length > 1);
  const wordsB = normB.split(/\s+/).filter(w => w.length > 1);
  const common = wordsA.filter(w => wordsB.includes(w));

  // Si comparten al menos 2 palabras o el 50% de las palabras (ej. nombre + primer apellido), no son diferentes
  if (common.length >= 2) return false;
  if (wordsA.length === 1 && common.length === 1) return false;
  if (wordsB.length === 1 && common.length === 1) return false;

  return true;
}

/**
 * Determina si dos pedidos corresponden estrictamente al mismo cliente / entidad
 * basándose en al menos un identificador común fiable: IP, Email, Teléfono, DNI o Nombre Completo.
 */
export function getCustomerMatch(a: OrderAttribution, b: OrderAttribution): CustomerMatchResult {
  if (a.order_id === b.order_id) {
    return { match: true, signal: 'dni', detail: 'Mismo pedido' };
  }

  // 1. IP Coincidente (excluyendo localhosts o vacíos)
  const ipA = a.customer_ip?.trim();
  const ipB = b.customer_ip?.trim();
  if (ipA && ipB && ipA !== '127.0.0.1' && ipA !== '::1' && ipA === ipB) {
    return { match: true, signal: 'ip', detail: `Misma IP (${ipA})` };
  }

  // 2. Email Coincidente
  const emailA = normalizeEmail(a.customer_email);
  const emailB = normalizeEmail(b.customer_email);
  if (emailA && emailB && emailA === emailB) {
    return { match: true, signal: 'email', detail: `Mismo Email (${emailA})` };
  }

  // 3. Teléfono Coincidente (al menos 8 dígitos comparando los 9 dígitos finales)
  const phoneA = normalizePhone(a.customer_phone);
  const phoneB = normalizePhone(b.customer_phone);
  if (phoneA && phoneB && phoneA.length >= 8 && phoneA === phoneB) {
    return { match: true, signal: 'phone', detail: `Mismo Teléfono (${phoneA})` };
  }

  // 4. DNI / NIF Coincidente (al menos 6 caracteres válidos)
  const dniA = normalizeDni(a.customer_dni);
  const dniB = normalizeDni(b.customer_dni);
  if (dniA && dniB && dniA.length >= 6 && dniA === dniB) {
    return { match: true, signal: 'dni', detail: `Mismo DNI (${dniA})` };
  }

  // 5. Nombre Completo Idéntico (si tiene al menos 2 palabras y longitud > 6 caracteres)
  const nameA = (a.customer_name || '').trim().toLowerCase();
  const nameB = (b.customer_name || '').trim().toLowerCase();
  if (nameA && nameB && nameA.length > 6 && nameA.includes(' ') && nameA === nameB) {
    return { match: true, signal: 'name', detail: `Mismo Titular (${a.customer_name})` };
  }

  return { match: false };
}

/**
 * Devuelve todos los pedidos de la lista que corresponden estrictamente al mismo cliente
 * que el pedido objetivo, ordenados cronológicamente.
 */
export function findRelatedCustomerOrders(
  target: OrderAttribution,
  allOrders: OrderAttribution[]
): Array<OrderAttribution & { matchSignal?: string }> {
  const related: Array<OrderAttribution & { matchSignal?: string }> = [];

  for (const o of allOrders) {
    if (o.order_id === target.order_id) continue;
    const res = getCustomerMatch(target, o);
    if (res.match) {
      related.push({ ...o, matchSignal: res.detail });
    }
  }

  return related.sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
}

/**
 * Devuelve un resumen forense de los intentos de este cliente en la base de datos completa.
 */
export function getCustomerAttemptsSummary(
  order: OrderAttribution,
  allOrders: OrderAttribution[]
): CustomerAttemptsSummary {
  const related = findRelatedCustomerOrders(order, allOrders);
  const clusterOrders = [order, ...related].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const totalAttempts = clusterOrders.length;
  const failedAttempts = clusterOrders.filter(
    (o) => o.estado === 'failed' || o.estado === 'cancelled'
  ).length;

  const succeededOrder = clusterOrders.find(
    (o) => o.estado === 'processing' || o.estado === 'completed'
  );
  const hasCompleted = !!succeededOrder;

  // Ráfaga Bot: Misma IP con >= 4 fallos
  const isBotBurst = failedAttempts >= 4;

  // Candidato a Rescate Comercial: >= 2 intentos fallidos y ninguna compra completada
  const isRescueCandidate = failedAttempts >= 2 && !hasCompleted;

  const matchSignal = related.length > 0 ? related[0].matchSignal : undefined;

  return {
    totalAttempts,
    failedAttempts,
    hasCompleted,
    succeededOrder,
    isBotBurst,
    isRescueCandidate,
    matchSignal,
    clusterOrders,
  };
}

/**
 * Ordena y agrupa los pedidos para que los pedidos del mismo cliente/IP
 * aparezcan consecutivos en la tabla, priorizando los clusters con múltiples intentos.
 */
export function clusterAndSortOrders(
  orders: OrderAttribution[]
): OrderAttribution[] {
  const visited = new Set<number>();
  const clustered: OrderAttribution[] = [];

  // 1. Procesar pedidos agrupándolos por identidad
  for (const o of orders) {
    if (visited.has(o.order_id)) continue;

    // Encontrar todos los pedidos de la lista filtrada que pertenecen a este mismo cliente
    const siblings = orders.filter(
      (other) => other.order_id === o.order_id || getCustomerMatch(o, other).match
    );

    // Ordenar pedidos hermanos por fecha descendente
    siblings.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    siblings.forEach((s) => {
      if (!visited.has(s.order_id)) {
        visited.add(s.order_id);
        clustered.push(s);
      }
    });
  }

  return clustered;
}
