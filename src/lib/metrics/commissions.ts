export interface CommissionRule {
  label: string;
  percentRate: number; // e.g. 0.008 = 0.8%
  fixedFeeEur: number;
}

export type ChannelBillingModel = "cpc" | "commission_in_price";

export interface MarketplaceChannelConfig {
  label: string;
  billingModel: ChannelBillingModel;
  cpcEur?: number;
  minFeeEur?: number;
  bnplSurchargeRate?: number;
  defaultRateMkp?: number;
  defaultRateDuo?: number;
  categoryRatesMkp?: Record<string, number>;
  categoryRatesDuo?: Record<string, number>;
}

export const PAID_ORDER_STATUSES = new Set<string>(["processing", "completed"]);
export const FAILED_ORDER_STATUSES = new Set<string>([
  "failed",
  "cancelled",
  "refunded",
]);

// ponytail: global commission dictionary in code; add per-store DB overrides only when stores negotiate custom rates.
export const DEFAULT_GATEWAY_COMMISSIONS: Record<string, CommissionRule> = {
  redsys: { label: "Redsys Tarjeta", percentRate: 0.007, fixedFeeEur: 0 },
  bizum: { label: "Bizum", percentRate: 0.008, fixedFeeEur: 0 },
  googlepay: { label: "Google Pay", percentRate: 0.007, fixedFeeEur: 0 },
  applepay: { label: "Apple Pay", percentRate: 0.007, fixedFeeEur: 0 },
  sequra: { label: "SeQura", percentRate: 0.03, fixedFeeEur: 0 },
  cetelem: { label: "Cetelem", percentRate: 0.025, fixedFeeEur: 0 },
  aplazame: { label: "Aplazame", percentRate: 0.03, fixedFeeEur: 0 },
  stripe: { label: "Stripe", percentRate: 0.015, fixedFeeEur: 0.25 },
  paypal: { label: "PayPal", percentRate: 0.029, fixedFeeEur: 0.35 },
  bacs: { label: "Transferencia Bancaria", percentRate: 0, fixedFeeEur: 0 },
};

// Commission-in-price channels (Mirakl / KuantoKusta) adjust selling price in Fase 4/5 and do NOT add CPA spend.
// CPC channels (Idealo 0.31 EUR/click) incur direct traffic spend tracked in channel_expenses for CPA/ROAS/MER.
export const DEFAULT_MARKETPLACE_CHANNELS: Record<string, MarketplaceChannelConfig> = {
  idealo: {
    label: "Idealo",
    billingModel: "cpc",
    cpcEur: 0.31,
  },
  kuantokusta: {
    label: "KuantoKusta",
    billingModel: "commission_in_price",
    minFeeEur: 0.7,
    bnplSurchargeRate: 0.01,
    defaultRateMkp: 0.13,
    defaultRateDuo: 0.075,
    categoryRatesMkp: {
      smartphones: 0.07,
      informatica: 0.07,
      imagen_sonido: 0.07,
      smart_home: 0.07,
      electronica: 0.07,
      electrodomesticos: 0.07,
      consolas: 0.09,
      reacondicionados: 0.09,
      accesorios_tech: 0.11,
      otros: 0.13,
    },
    categoryRatesDuo: {
      smartphones: 0.045,
      informatica: 0.045,
      imagen_sonido: 0.045,
      smart_home: 0.045,
      electronica: 0.045,
      electrodomesticos: 0.045,
      consolas: 0.055,
      reacondicionados: 0.055,
      accesorios_tech: 0.065,
      otros: 0.075,
    },
  },
  pccomponentes: { label: "PcComponentes", billingModel: "commission_in_price" },
  mediamarkt: { label: "MediaMarkt", billingModel: "commission_in_price" },
  miravia: { label: "Miravia", billingModel: "commission_in_price" },
  amazon: { label: "Amazon", billingModel: "commission_in_price" },
  carrefour: { label: "Carrefour", billingModel: "commission_in_price" },
  phonehouse: { label: "PhoneHouse", billingModel: "commission_in_price" },
  worten: { label: "Worten", billingModel: "commission_in_price" },
  elcorteingles: { label: "El Corte Inglés", billingModel: "commission_in_price" },
  conforama: { label: "Conforama", billingModel: "commission_in_price" },
  decathlon: { label: "Decathlon", billingModel: "commission_in_price" },
  pixmania: { label: "Pixmania", billingModel: "commission_in_price" },
  fnac: { label: "Fnac", billingModel: "commission_in_price" },
  backmarket: { label: "Back Market", billingModel: "commission_in_price" },
};

export function normalizeChannelSlug(input: string | null | undefined): string {
  if (!input) return "directo";
  const slug = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\(referer\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "directo";
}

export function resolveGatewayKey(
  paymentMethod: string | null | undefined,
  paymentTitle: string | null | undefined
): string {
  const title = (paymentTitle ?? "").trim();
  const raw = `${paymentMethod ?? ""} ${title}`.toLowerCase();

  // Prioritize specific digital wallets and alternative payment methods before generic card/TPV
  if (raw.includes("googlepay") || raw.includes("google pay") || raw.includes("gpay")) {
    return "googlepay";
  }
  if (raw.includes("applepay") || raw.includes("apple pay")) {
    return "applepay";
  }
  if (raw.includes("bizum")) return "bizum";
  if (raw.includes("sequra") || raw.includes("fraccionado")) return "sequra";
  if (raw.includes("cetelem")) return "cetelem";
  if (raw.includes("aplazame")) return "aplazame";
  if (raw.includes("klarna")) return "klarna";
  if (raw.includes("revolut")) return "revolut";
  if (raw.includes("scalapay")) return "scalapay";
  if (raw.includes("stripe")) return "stripe";
  if (raw.includes("paypal")) return "paypal";
  if (raw.includes("redsys") || raw.includes("tpv") || raw.includes("tarjeta")) {
    return "redsys";
  }
  if (raw.includes("bacs") || raw.includes("transfer")) return "bacs";
  return normalizeChannelSlug(title || paymentMethod || "otros");
}

export function estimateGatewayFee(
  paymentMethod: string | null | undefined,
  paymentTitle: string | null | undefined,
  revenue: number,
  overrides?: Record<string, CommissionRule>
): number {
  if (revenue <= 0) return 0;
  const key = resolveGatewayKey(paymentMethod, paymentTitle);
  const rule = overrides?.[key] ?? DEFAULT_GATEWAY_COMMISSIONS[key];
  if (!rule) return 0;
  return Number((revenue * rule.percentRate + rule.fixedFeeEur).toFixed(2));
}
