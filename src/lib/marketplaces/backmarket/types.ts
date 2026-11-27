// Endtropia Hub — BackMarket Isolated Island Types, Official States, EU Markets & Zod Schemas
// Pure module (.ts relative imports for native node --test)

import { z } from "zod";
import type { ChannelTabId } from "../channelCatalog.ts";
import type { ChannelConfigDiff } from "../configDiff.ts";
import { categoryMarginRuleSchema, priceStrategySchema, roundStrategySchema } from "../mirakl/types.ts";

export const BACKMARKET_OFFICIAL_STATES: Array<{ code: number; label: string }> = [
  { code: 9, label: "9 — Premium" },
  { code: 0, label: "0 — Excelente" },
  { code: 1, label: "1 — Muy bueno" },
  { code: 2, label: "2 — Bueno" },
  { code: 3, label: "3 — Correcto / Usado" },
];

export const BACKMARKET_VALID_STATE_CODES = new Set<number>([0, 1, 2, 3, 9]);

export const BACKMARKET_MARKET_CODES = [
  "es-es",
  "fr-fr",
  "de-de",
  "it-it",
  "pt-pt",
  "fr-be",
  "nl-nl",
  "el-gr",
  "en-ie",
  "de-at",
  "sv-se",
  "sk-sk",
  "fi-fi",
] as const;

export type BackMarketCode = (typeof BACKMARKET_MARKET_CODES)[number];

export const BACKMARKET_MARKETS: Array<{ code: BackMarketCode; label: string; currency: "EUR" | "SEK" }> = [
  { code: "es-es", label: "España (es-es)", currency: "EUR" },
  { code: "fr-fr", label: "Francia (fr-fr)", currency: "EUR" },
  { code: "de-de", label: "Alemania (de-de)", currency: "EUR" },
  { code: "it-it", label: "Italia (it-it)", currency: "EUR" },
  { code: "pt-pt", label: "Portugal (pt-pt)", currency: "EUR" },
  { code: "fr-be", label: "Bélgica FR (fr-be)", currency: "EUR" },
  { code: "nl-nl", label: "Países Bajos (nl-nl)", currency: "EUR" },
  { code: "el-gr", label: "Grecia (el-gr)", currency: "EUR" },
  { code: "en-ie", label: "Irlanda (en-ie)", currency: "EUR" },
  { code: "de-at", label: "Austria (de-at)", currency: "EUR" },
  { code: "sv-se", label: "Suecia (sv-se · SEK)", currency: "SEK" },
  { code: "sk-sk", label: "Eslovaquia (sk-sk)", currency: "EUR" },
  { code: "fi-fi", label: "Finlandia (fi-fi)", currency: "EUR" },
];

export const BACKMARKET_CATEGORY_RULES: Array<{
  categoryId: string;
  label: string;
  patterns: string[];
}> = [
  { categoryId: "5", label: "iPad", patterns: ["ipad"] },
  { categoryId: "170", label: "Apple Watch", patterns: ["apple watch"] },
  { categoryId: "511", label: "Smartwatch / Pulsera", patterns: ["galaxy watch", "smartwatch"] },
  { categoryId: "559", label: "Tabletas", patterns: ["galaxy tab", "tcl tab", "tab s", "tab a"] },
  {
    categoryId: "2",
    label: "Smartphone / Consola",
    patterns: [
      "iphone",
      "galaxy s",
      "galaxy a",
      "galaxy z",
      "galaxy note",
      "galaxy xcover",
      "poco",
      "redmi",
      "vivo v",
      "vivo y",
      "switch",
    ],
  },
];

export const backMarketExtraSettingsSchema = z.object({
  user_agent: z.string().trim().max(160).default(""),
  markets: z.array(z.enum(BACKMARKET_MARKET_CODES)).min(1).default(["es-es"]),
  sek_exchange_rate: z.coerce.number().positive().max(100).default(10.9),
  default_weight_g: z.coerce.number().int().min(0).max(50000).default(0),
  category_margins: z.record(z.string(), categoryMarginRuleSchema).default({}),
  category_id_overrides: z.record(z.string(), z.string().trim().regex(/^\d+$/)).default({}),
});

export type BackMarketExtraSettings = z.infer<typeof backMarketExtraSettingsSchema>;

export const backMarketConfigSchema = z.object({
  enabled: z.boolean().default(false),
  condition_attribute: z.string().trim().min(1).max(64).default("pa_estado"),
  // Zero hardcoded condition fallback: unmapped pa_estado rows are strictly omitted
  condition_mappings: z.record(z.string(), z.coerce.number().int().min(0).max(9)).default({}),
  ean_priority: z.array(z.string().trim().min(1)).default(["ean_backmarket", "ean", "global_unique_id"]),
  require_valid_ean: z.boolean().default(true),
  category_filter_mode: z.enum(["all", "include", "exclude"]).default("all"),
  selected_categories: z.array(z.string()).default([]),
  price_markup_pct: z.coerce.number().min(0).max(95).default(12.0),
  price_strategy: priceStrategySchema.default("prefer_sale"),
  round_strategy: roundStrategySchema.default("exact"),
  min_stock_threshold: z.coerce.number().int().min(0).max(1000).default(1),
  extra_settings: backMarketExtraSettingsSchema.default({}),
});

export type BackMarketConfigInput = z.infer<typeof backMarketConfigSchema>;

export interface BackMarketTaskResult {
  task_id: string;
  status: string;
  rows: number;
  error?: string;
}

export interface BackMarketSyncSummary {
  total_products?: number;
  exported_offers?: number;
  skipped_variable_parents?: number;
  skipped_invalid_ean?: number;
  skipped_unmapped_condition?: number;
  skipped_unmapped_category?: number;
  skipped_category_filter?: number;
  skipped_price_zero?: number;
  duration_ms?: number;
  error?: string;
  error_sample?: Array<{ sku: string; title?: string; error: string }>;
  market_tasks?: Record<string, BackMarketTaskResult>;
}

export interface BackMarketConfigPublic extends BackMarketConfigInput {
  store_id: string;
  channel_key: "backmarket";
  module_enabled: boolean;
  has_api_key: boolean;
  api_key_last4: string | null;
  last_sync_at: string | null;
  last_sync_status: "idle" | "running" | "success" | "failed";
  last_sync_summary: BackMarketSyncSummary;
}

export function parseBackMarketExtraSettings(raw: unknown): BackMarketExtraSettings {
  const parsed = backMarketExtraSettingsSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : backMarketExtraSettingsSchema.parse({});
}

function stableJson(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) return `[${value.map((v) => stableJson(v)).join(",")}]`;
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableJson(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export function computeBackMarketConfigDiff(
  saved: BackMarketConfigPublic | null,
  draft: BackMarketConfigPublic | null,
  pendingApiKey = ""
): ChannelConfigDiff {
  const diff: ChannelConfigDiff = { totalChanges: 0, byTab: {}, changedFields: new Set() };
  if (!saved || !draft) return diff;
  const mark = (field: string, tab?: ChannelTabId) => {
    diff.totalChanges += 1;
    diff.changedFields.add(field);
    if (tab) diff.byTab[tab] = (diff.byTab[tab] ?? 0) + 1;
  };

  if (saved.enabled !== draft.enabled) mark("enabled");
  if (pendingApiKey.trim().length > 0) mark("api_key", "publicacion");
  if (saved.extra_settings.user_agent !== draft.extra_settings.user_agent) mark("user_agent", "publicacion");
  if (stableJson([...saved.extra_settings.markets].sort()) !== stableJson([...draft.extra_settings.markets].sort())) {
    mark("markets", "publicacion");
  }
  if (Number(saved.extra_settings.sek_exchange_rate) !== Number(draft.extra_settings.sek_exchange_rate)) {
    mark("sek_exchange_rate", "publicacion");
  }
  if (Number(saved.extra_settings.default_weight_g) !== Number(draft.extra_settings.default_weight_g)) {
    mark("default_weight_g", "publicacion");
  }
  if (saved.category_filter_mode !== draft.category_filter_mode) mark("category_filter_mode", "publicacion");
  if (stableJson([...saved.selected_categories].sort()) !== stableJson([...draft.selected_categories].sort())) {
    mark("selected_categories", "publicacion");
  }
  if (Number(saved.price_markup_pct) !== Number(draft.price_markup_pct)) mark("price_markup_pct", "reglas");
  if (saved.price_strategy !== draft.price_strategy) mark("price_strategy", "reglas");
  if (saved.round_strategy !== draft.round_strategy) mark("round_strategy", "reglas");
  if (Number(saved.min_stock_threshold) !== Number(draft.min_stock_threshold)) mark("min_stock_threshold", "reglas");
  if (saved.require_valid_ean !== draft.require_valid_ean) mark("require_valid_ean", "reglas");
  if (stableJson(saved.extra_settings.category_margins) !== stableJson(draft.extra_settings.category_margins)) {
    mark("category_margins", "reglas");
  }
  if (stableJson(saved.extra_settings.category_id_overrides) !== stableJson(draft.extra_settings.category_id_overrides)) {
    mark("category_id_overrides", "reglas");
  }
  if (saved.condition_attribute !== draft.condition_attribute) mark("condition_attribute", "mapeo");
  if (stableJson(saved.condition_mappings) !== stableJson(draft.condition_mappings)) {
    mark("condition_mappings", "mapeo");
  }
  return diff;
}
