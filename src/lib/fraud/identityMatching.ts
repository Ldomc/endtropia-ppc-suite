export interface FraudOrderInput {
  id: number;
  woo_order_id: number;
  revenue: number;
  currency: string;
  status: string;
  first_platform?: string | null;
  last_platform?: string | null;
  payment_method?: string | null;
  payment_method_title?: string | null;
  customer_name?: string | null;
  customer_email?: string | null;
  customer_phone?: string | null;
  customer_dni?: string | null;
  customer_address?: string | null;
  customer_city?: string | null;
  customer_postcode?: string | null;
  customer_ip?: string | null;
  lead_status?: string | null;
  crm_notes?: string | null;
  ordered_at: string;
}

export interface CustomerMatchResult {
  match: boolean;
  signal?: "ip" | "email" | "phone" | "dni" | "name";
  detail?: string;
}

export type LinkedOrder<T extends FraudOrderInput = FraudOrderInput> = T & {
  matchSignal?: string;
};

export function normalizePhone(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 9 ? digits.slice(-9) : digits;
}

export function normalizeDni(dni?: string | null): string {
  if (!dni) return "";
  return dni.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function normalizeEmail(email?: string | null): string {
  if (!email) return "";
  return email.trim().toLowerCase();
}

export function normalizeName(name?: string | null): string {
  if (!name) return "";
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const NON_PUBLIC_IP_RX =
  /^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1$|::$|fe[89ab][0-9a-f]:|fc|fd|::ffff:(127\.|10\.|192\.168\.|0\.|7f00:))/i;

export function isPublicIp(ip?: string | null): string | null {
  const clean = (ip ?? "").trim().toLowerCase();
  if (!clean || clean.length > 45 || NON_PUBLIC_IP_RX.test(clean)) return null;
  if (!/^[0-9a-f.:]+$/.test(clean)) return null;
  return clean;
}

export function areNamesSubstantiallyDifferent(
  nameA?: string | null,
  nameB?: string | null,
  dniA?: string | null,
  dniB?: string | null
): boolean {
  const normA = normalizeName(nameA);
  const normB = normalizeName(nameB);
  if (!normA || !normB || normA === normB) return false;

  const cleanDniA = normalizeDni(dniA);
  const cleanDniB = normalizeDni(dniB);
  if (cleanDniA.length >= 6 && cleanDniA === cleanDniB) return false;

  const wordsA = Array.from(new Set(normA.split(/\s+/).filter((w) => w.length > 1)));
  const wordsB = Array.from(new Set(normB.split(/\s+/).filter((w) => w.length > 1)));
  const common = wordsA.filter((w) => wordsB.includes(w));

  if (common.length >= 2) return false;
  if (wordsA.length === 1 && common.length === 1) return false;
  if (wordsB.length === 1 && common.length === 1) return false;

  return true;
}

export function getCustomerMatch(
  a: FraudOrderInput,
  b: FraudOrderInput
): CustomerMatchResult {
  if (a.woo_order_id === b.woo_order_id) {
    return { match: true, signal: "dni", detail: "Mismo pedido" };
  }

  const ipA = isPublicIp(a.customer_ip);
  const ipB = isPublicIp(b.customer_ip);
  if (ipA && ipB && ipA === ipB) {
    return { match: true, signal: "ip", detail: `Misma IP (${ipA})` };
  }

  const emailA = normalizeEmail(a.customer_email);
  const emailB = normalizeEmail(b.customer_email);
  if (emailA && emailB && emailA === emailB) {
    return { match: true, signal: "email", detail: `Mismo Email (${emailA})` };
  }

  const phoneA = normalizePhone(a.customer_phone);
  const phoneB = normalizePhone(b.customer_phone);
  if (phoneA.length >= 8 && phoneA === phoneB) {
    return { match: true, signal: "phone", detail: `Mismo Teléfono (${phoneA})` };
  }

  const dniA = normalizeDni(a.customer_dni);
  const dniB = normalizeDni(b.customer_dni);
  if (dniA.length >= 6 && dniA === dniB) {
    return { match: true, signal: "dni", detail: `Mismo DNI (${dniA})` };
  }

  const nameA = normalizeName(a.customer_name);
  const nameB = normalizeName(b.customer_name);
  if (nameA.length > 6 && nameA.includes(" ") && nameA === nameB) {
    return { match: true, signal: "name", detail: `Mismo Titular (${a.customer_name})` };
  }

  return { match: false };
}

export function findRelatedCustomerOrders<T extends FraudOrderInput>(
  target: T,
  allOrders: readonly T[]
): LinkedOrder<T>[] {
  const related: LinkedOrder<T>[] = [];
  for (const candidate of allOrders) {
    if (candidate.woo_order_id === target.woo_order_id) continue;
    const res = getCustomerMatch(target, candidate);
    if (res.match) {
      related.push({ ...candidate, matchSignal: res.detail });
    }
  }
  return related.sort(
    (a, b) => Date.parse(a.ordered_at) - Date.parse(b.ordered_at)
  );
}
