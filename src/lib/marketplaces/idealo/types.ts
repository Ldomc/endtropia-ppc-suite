// Endtropia Hub — Idealo (CPC) Domain Types & Validation Schemas
// Strict Zod schemas for Idealo XML feed configuration and CPC click auditing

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

export const DEFAULT_IDEALO_CONDITION_MAPPINGS: Record<string, IdealoConditionRule> = {
  Nuevo: { conditionType: "NEW", condition: "", exclude: false, stripTitleAfterDash: true },
  "Como nuevo": { conditionType: "NEW", condition: "", exclude: false, stripTitleAfterDash: true },
  Premium: { conditionType: "REFURBISHED", condition: "EXCELLENT", exclude: false, stripTitleAfterDash: false },
  Excelente: { conditionType: "AS_NEW", condition: "EXCELLENT", exclude: false, stripTitleAfterDash: false },
  "Muy bueno": { conditionType: "REFURBISHED", condition: "VERY_GOOD", exclude: false, stripTitleAfterDash: false },
  Bueno: { conditionType: "AS_NEW", condition: "VERY_GOOD", exclude: false, stripTitleAfterDash: false },
  Correcto: { conditionType: "REFURBISHED", condition: "ACCEPTABLE", exclude: false, stripTitleAfterDash: false },
  Usado: { conditionType: "USED", condition: "EXCELLENT", exclude: false, stripTitleAfterDash: false },
};

export const idealoExtraSettingsSchema = z.object({
  cpc_eur: z.coerce.number().min(0).max(50).default(0.31),
  delivery_time: z.string().trim().min(1).max(64).default("24/48h"),
  shipping_cost_eur: z.coerce.number().min(0).max(500).default(7.44),
  free_shipping_threshold_eur: z.coerce.number().min(0).max(100000).default(100),
  require_feed_token: z.boolean().default(false),
  use_click_tracker: z.boolean().default(true),
  strip_title_after_dash: z.boolean().default(false),
  utm_source: z.string().trim().min(1).max(64).default("idealo"),
  utm_medium: z.string().trim().min(1).max(64).default("cpc"),
  utm_campaign: z.string().trim().min(1).max(64).default("idealo"),
  condition_mappings_idealo: z
    .record(z.string(), idealoConditionRuleSchema)
    .default(DEFAULT_IDEALO_CONDITION_MAPPINGS),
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
  skippedExcludedCondition: number;
  skippedEan: number;
  skippedNoUrl: number;
  skippedInvalidPrice: number;
}

export interface IdealoClickRow {
  id: string;
  product_id: string | null;
  sku: string | null;
  cpc_eur: number;
  is_bot: boolean;
  is_duplicate: boolean;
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
  estimatedCostEur: number;
}

export interface IdealoClickAuditSummary {
  totalClicks: number;
  billableClicks: number;
  botClicks: number;
  duplicateClicks: number;
  estimatedCostEur: number;
  grossCostEur: number;
  avgCpcEur: number;
  topProducts: IdealoTopProductClick[];
}

export function parseIdealoExtraSettings(raw: unknown): IdealoExtraSettings {
  const parsed = idealoExtraSettingsSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : idealoExtraSettingsSchema.parse({});
}
