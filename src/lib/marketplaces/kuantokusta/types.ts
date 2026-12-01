// Endtropia Hub — KuantoKusta Domain Types, Pricing Helpers & Zod Schemas
// Reuses Mirakl net-commission pricing types with MKP/DUO plans, optional BNPL (+1%) and commission VAT

import { z } from "zod";
import {
  categoryMarginRuleSchema,
  priceStrategySchema,
  roundStrategySchema,
} from "../mirakl/types.ts";

export const kuantoKustaTariffPlanSchema = z.enum(["mkp", "duo"]);
export type KuantoKustaTariffPlan = z.infer<typeof kuantoKustaTariffPlanSchema>;

export const kuantoKustaConditionRuleSchema = z.object({
  condition: z.string().trim().min(1).max(48),
  is_new: z.boolean().default(false),
  exclude: z.boolean().default(false),
  stripTitleAfterDash: z.boolean().default(false),
});
export type KuantoKustaConditionRule = z.infer<typeof kuantoKustaConditionRuleSchema>;

export const KK_CONDITION_PRESETS: Array<{
  value: string;
  label: string;
  defaultIsNew: boolean;
}> = [
  { value: "Nuevo", label: "Nuevo (ES)", defaultIsNew: true },
  { value: "New", label: "New (EN)", defaultIsNew: true },
  { value: "Grade A", label: "Grade A (Reacond. A)", defaultIsNew: false },
  { value: "Grade B", label: "Grade B (Reacond. B)", defaultIsNew: false },
  { value: "Grade C", label: "Grade C (Reacond. C)", defaultIsNew: false },
  { value: "Refurbished", label: "Refurbished", defaultIsNew: false },
  { value: "Used", label: "Used (Usado)", defaultIsNew: false },
];

export const KK_REFERENCE_RATES: Array<{
  label: string;
  mkpPct: number;
  duoPct: number;
}> = [
  { label: "Smartphones, Hardware, Tablets, Eletrodom.", mkpPct: 7, duoPct: 4.5 },
  { label: "Usados e Recondicionados, Consolas, Desporto", mkpPct: 9, duoPct: 5.5 },
  { label: "Equipamento Escritório", mkpPct: 10, duoPct: 6 },
  { label: "Acessórios Tech, Saúde, Puericultura, Ferram.", mkpPct: 11, duoPct: 6.5 },
  { label: "Jogos, Instrumentos, Animais", mkpPct: 12, duoPct: 7 },
  { label: "Casa, Moda, Auto, Outros", mkpPct: 13, duoPct: 7.5 },
];

export const kuantoKustaEnvironmentSchema = z.enum(["prod", "test"]);
export type KuantoKustaEnvironment = z.infer<typeof kuantoKustaEnvironmentSchema>;

export const kuantoKustaExtraSettingsSchema = z.object({
  tariff_plan: kuantoKustaTariffPlanSchema.default("mkp"),
  kms_environment: kuantoKustaEnvironmentSchema.default("prod"),
  include_bnpl: z.boolean().default(false),
  commission_vat_pct: z.coerce.number().min(0).max(30).default(0),
  shipping_cost_eur: z.coerce.number().min(0).max(500).default(7.44),
  free_shipping_threshold_eur: z.coerce.number().min(0).max(100000).default(100),
  delivery_time: z.string().trim().min(1).max(32).default("2"),
  id_suffix: z
    .string()
    .trim()
    .max(16)
    .regex(/^[a-zA-Z0-9_-]*$/, "Solo caracteres alfanuméricos, guión o guión bajo")
    .default(""),
  default_family: z.string().trim().max(64).default("Dispositivos"),
  strip_title_after_dash: z.boolean().default(false),
  utm_source: z.string().trim().min(1).max(64).default("kuantokusta"),
  utm_medium: z.string().trim().min(1).max(64).default("cpa"),
  utm_campaign: z.string().trim().min(1).max(64).default("kuantokusta"),
  category_margins: z.record(z.string(), categoryMarginRuleSchema).default({}),
  // Zero hardcoded store-specific defaults; populated strictly from detected pa_estado terms
  condition_mappings_kk: z.record(z.string(), kuantoKustaConditionRuleSchema).default({}),
});

export type KuantoKustaExtraSettings = z.infer<typeof kuantoKustaExtraSettingsSchema>;

export const kuantoKustaConfigInputSchema = z.object({
  enabled: z.boolean().default(false),
  condition_attribute: z.string().trim().min(1).max(64).default("pa_estado"),
  ean_priority: z
    .array(z.string().trim().min(1))
    .default(["ean_kuantokusta", "ean", "global_unique_id"]),
  require_valid_ean: z.boolean().default(false),
  category_filter_mode: z.enum(["all", "include", "exclude"]).default("all"),
  selected_categories: z.array(z.string()).default([]),
  price_markup_pct: z.coerce.number().min(0).max(95).default(7),
  price_strategy: priceStrategySchema.default("prefer_sale"),
  round_strategy: roundStrategySchema.default("exact"),
  min_stock_threshold: z.coerce.number().int().min(1).max(1000).default(1),
  extra_settings: kuantoKustaExtraSettingsSchema.default({}),
});

export type KuantoKustaConfigInput = z.infer<typeof kuantoKustaConfigInputSchema>;

export interface KuantoKustaConfigPublic extends KuantoKustaConfigInput {
  store_id: string;
  store_slug: string;
  module_enabled: boolean;
  has_feed_token: boolean;
  feed_token: string | null;
  has_kms_api_key?: boolean;
  kms_api_key_last4?: string | null;
}

export interface KuantoKustaFeedStats {
  total: number;
  exported: number;
  skippedVariable: number;
  skippedOutOfStock: number;
  skippedCategory: number;
  skippedUnmappedCondition: number;
  skippedExcludedCondition: number;
  skippedEan: number;
  skippedNoUrl: number;
  skippedInvalidPrice: number;
}

export function parseKuantoKustaExtraSettings(raw: unknown): KuantoKustaExtraSettings {
  const parsed = kuantoKustaExtraSettingsSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : kuantoKustaExtraSettingsSchema.parse({});
}

/**
 * Computes effective commission percentage for KuantoKusta net gross-up:
 * effectivePct = (basePct + (includeBnpl ? 1 : 0)) * (1 + commissionVatPct / 100), capped at 95%.
 */
export function computeEffectiveKuantoKustaPct(
  basePct: number,
  includeBnpl: boolean,
  commissionVatPct: number
): number {
  const safeBase = Math.max(0, Number(basePct) || 0);
  const subtotal = safeBase + (includeBnpl ? 1 : 0);
  if (subtotal <= 0) return 0;
  const safeVat = Math.min(30, Math.max(0, Number(commissionVatPct) || 0));
  const raw = subtotal * (1 + safeVat / 100);
  return Math.min(95, Math.round(raw * 1000) / 1000);
}

/** Parses capability feed filename "<storeSlug>_<hash32>.xml" into slug and opaque token. */
export function parseKuantoKustaFeedFilename(
  rawSegment: string
): { storeSlug: string; token: string } | null {
  const clean = rawSegment.trim();
  if (!clean.toLowerCase().endsWith(".xml")) return null;
  const stem = clean.slice(0, -4);
  const sepIdx = stem.indexOf("_");
  if (sepIdx <= 0) return null;

  const storeSlug = stem.slice(0, sepIdx).toLowerCase();
  const token = stem.slice(sepIdx + 1);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(storeSlug)) return null;
  if (!/^[a-zA-Z0-9_-]{24,64}$/.test(token)) return null;
  return { storeSlug, token };
}

/** Case-insensitive lookup for a store condition term inside condition_mappings_kk. */
export function findKkConditionRuleCaseInsensitive(
  mappings: Record<string, KuantoKustaConditionRule>,
  term: string
): { key: string; rule: KuantoKustaConditionRule } | null {
  const exact = mappings[term];
  if (exact) return { key: term, rule: exact };
  const target = term.trim().toLowerCase();
  if (!target) return null;
  for (const [k, rule] of Object.entries(mappings)) {
    if (k.trim().toLowerCase() === target) return { key: k, rule };
  }
  return null;
}
