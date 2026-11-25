// Endtropia Hub — Idealo (CPC) Domain Types & Validation Schemas
// Strict Zod schemas for Idealo XML feed configuration and scalable CPC click auditing

import { z } from "zod";

export const idealoConditionTypeSchema = z.enum(["NEW", "AS_NEW", "REFURBISHED", "USED"]);
export type IdealoConditionType = z.infer<typeof idealoConditionTypeSchema>;

export const idealoConditionGradeSchema = z.enum([
  "",
  "EXCELLENT",
  "VERY_GOOD",
  "GOOD",
  "ACCEPTABLE",
  "UNDEFINED",
]);
export type IdealoConditionGrade = z.infer<typeof idealoConditionGradeSchema>;

export const idealoConditionRuleSchema = z.object({
  conditionType: idealoConditionTypeSchema,
  condition: idealoConditionGradeSchema.default(""),
  exclude: z.boolean().default(false),
  stripTitleAfterDash: z.boolean().default(false),
});
export type IdealoConditionRule = z.infer<typeof idealoConditionRuleSchema>;

export const idealoExtraSettingsSchema = z.object({
  cpc_eur: z.coerce.number().min(0).max(50).default(0.31),
  delivery_time: z.string().trim().min(1).max(64).default("24/48h"),
  shipping_cost_eur: z.coerce.number().min(0).max(500).default(7.44),
  free_shipping_threshold_eur: z.coerce.number().min(0).max(100000).default(100),
  require_feed_token: z.boolean().default(true),
  use_click_tracker: z.boolean().default(true),
  strip_title_after_dash: z.boolean().default(false),
  utm_source: z.string().trim().min(1).max(64).default("idealo"),
  utm_medium: z.string().trim().min(1).max(64).default("cpc"),
  utm_campaign: z.string().trim().min(1).max(64).default("idealo"),
  // Zero hardcoded store-specific defaults; mappings come strictly from detected pa_estado terms
  condition_mappings_idealo: z.record(z.string(), idealoConditionRuleSchema).default({}),
});

export type IdealoExtraSettings = z.infer<typeof idealoExtraSettingsSchema>;

export const idealoConfigInputSchema = z.object({
  enabled: z.boolean().default(false),
  condition_attribute: z.string().trim().min(1).max(64).default("pa_estado"),
  ean_priority: z.array(z.string().trim().min(1)).default(["ean_idealo", "ean", "global_unique_id"]),
  require_valid_ean: z.boolean().default(false),
  category_filter_mode: z.enum(["all", "include", "exclude"]).default("all"),
  selected_categories: z.array(z.string()).default([]),
  min_stock_threshold: z.coerce.number().int().min(1).max(1000).default(1),
  extra_settings: idealoExtraSettingsSchema.default({}),
});

export type IdealoConfigInput = z.infer<typeof idealoConfigInputSchema>;

export interface IdealoConfigPublic extends IdealoConfigInput {
  store_id: string;
  store_slug: string;
  module_enabled: boolean;
  has_feed_token: boolean;
  feed_token: string | null;
}

export interface IdealoFeedStats {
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

export type IdealoRefererSource = "idealo" | "direct" | "external";
export type IdealoDeviceType = "mobile" | "desktop" | "tablet" | "bot";

export interface IdealoClickRow {
  id: string;
  product_id: string | null;
  sku: string | null;
  cpc_eur: number;
  is_bot: boolean;
  is_duplicate: boolean;
  is_suspicious_burst?: boolean;
  stock_at_click?: number | null;
  price_at_click?: number | null;
  referer_source?: IdealoRefererSource | null;
  device_type?: IdealoDeviceType | null;
  clicked_at: string;
  product_title?: string | null;
}

export interface IdealoTopProductClick {
  productId: string | null;
  sku: string;
  title: string;
  totalClicks: number;
  billableClicks: number;
  botClicks: number;
  duplicateClicks: number;
  burstClicks: number;
  outOfStockClicks: number;
  estimatedCostEur: number;
  ordersCount: number;
  revenueEur: number;
  isBleeder: boolean;
}

export interface IdealoDailyClickRow {
  day: string;
  totalClicks: number;
  billableClicks: number;
  invalidClicks: number;
  outOfStockClicks: number;
  estimatedCostEur: number;
}

export interface IdealoClickAuditSummary {
  totalClicks: number;
  billableClicks: number;
  botClicks: number;
  duplicateClicks: number;
  suspiciousBurstClicks: number;
  suspiciousBurstCostEur: number;
  outOfStockClicks: number;
  outOfStockCostEur: number;
  idealoRefererClicks: number;
  nonIdealoRefererClicks: number;
  mobileClicks: number;
  desktopClicks: number;
  estimatedCostEur: number;
  grossCostEur: number;
  avgCpcEur: number;
  attributedOrders: number;
  attributedRevenueEur: number;
  bleederCount: number;
  totalProducts: number;
  topProducts: IdealoTopProductClick[];
  dailyBreakdown: IdealoDailyClickRow[];
}

export function parseIdealoExtraSettings(raw: unknown): IdealoExtraSettings {
  const parsed = idealoExtraSettingsSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : idealoExtraSettingsSchema.parse({});
}

/** Case-insensitive lookup for a store's condition term inside condition_mappings_idealo. */
export function findConditionRuleCaseInsensitive(
  mappings: Record<string, IdealoConditionRule>,
  term: string
): { key: string; rule: IdealoConditionRule } | null {
  const exact = mappings[term];
  if (exact) return { key: term, rule: exact };
  const target = term.trim().toLowerCase();
  if (!target) return null;
  for (const [k, rule] of Object.entries(mappings)) {
    if (k.trim().toLowerCase() === target) return { key: k, rule };
  }
  return null;
}
