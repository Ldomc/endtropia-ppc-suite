// Endtropia Hub — Mirakl MMP & Marketplace Types
// Strict typing for configurations, credentials, and Mirakl Offer CSV generation

import { z } from "zod";
import type { MiraklCsvProfile } from "../registry.ts";
import { resolveMiraklVatRate } from "../shared/offerHelpers.ts";

export const miraklEnvironmentSchema = z.enum(["test", "prod"]);
export type MiraklEnvironment = z.infer<typeof miraklEnvironmentSchema>;

export const priceStrategySchema = z.enum(["prefer_sale", "regular_only", "dual_strike"]);
export type PriceStrategy = z.infer<typeof priceStrategySchema>;

export const roundStrategySchema = z.enum(["exact", "95", "99"]);
export type RoundStrategy = z.infer<typeof roundStrategySchema>;

export const syncStatusSchema = z.enum(["idle", "running", "success", "failed"]);
export type SyncStatus = z.infer<typeof syncStatusSchema>;

export const categoryMarginRuleSchema = z.object({
  rate_new: z.coerce.number().min(0).max(95),
  rate_refurbished: z.coerce.number().min(0).max(95).optional(),
  canon_eur: z.coerce.number().min(0).max(500).optional(),
});
export type CategoryMarginRule = z.infer<typeof categoryMarginRuleSchema>;

export interface SyncSummary {
  import_id?: number;
  status?: string;
  total_products?: number;
  exported_offers?: number;
  skipped_variable_parents?: number;
  skipped_invalid_ean?: number;
  skipped_category_filter?: number;
  skipped_unmapped_condition?: number;
  skipped_invalid_price?: number;
  lines_read?: number;
  lines_in_success?: number;
  lines_in_error?: number;
  error_sample?: Array<{ line?: number; sku?: string; error?: string }>;
  duration_ms?: number;
  error_report_available?: boolean;
}

export const marketplaceConfigSchema = z.object({
  channel_key: z.string().default("pccomponentes"),
  enabled: z.boolean().default(false),
  environment: miraklEnvironmentSchema.default("test"),
  shop_id: z.string().nullable().optional(),
  condition_attribute: z.string().default("pa_estado"),
  condition_mappings: z.record(z.string(), z.coerce.number()).default({}),
  ean_priority: z.array(z.string()).default(["ean_pccomponentes", "ean", "global_unique_id"]),
  require_valid_ean: z.boolean().default(true),
  category_filter_mode: z.enum(["all", "include", "exclude"]).default("all"),
  selected_categories: z.array(z.string()).default([]),
  price_markup_pct: z.coerce.number().min(0).max(95).default(10.0),
  price_strategy: priceStrategySchema.default("prefer_sale"),
  round_strategy: roundStrategySchema.default("exact"),
  min_stock_threshold: z.coerce.number().int().min(0).default(1),
  leadtime_to_ship: z.coerce.number().int().min(1).max(30).default(1),
  extra_settings: z.record(z.string(), z.unknown()).default({}),
});

export type MarketplaceConfigInput = z.infer<typeof marketplaceConfigSchema>;

export interface StoreMarketplaceConfigRow extends MarketplaceConfigInput {
  store_id: string;
  last_sync_at: string | null;
  last_sync_status: SyncStatus;
  last_sync_summary: SyncSummary;
  created_at: string;
  updated_at: string;
}

export interface StoreMarketplaceConfigPublic extends MarketplaceConfigInput {
  store_id: string;
  module_enabled?: boolean;
  has_api_key: boolean;
  api_key_last4: string | null;
  last_sync_at: string | null;
  last_sync_status: SyncStatus;
  last_sync_summary: SyncSummary;
}

export interface MiraklOfferItem {
  sku: string;
  productId: string;
  productIdType: "EAN";
  price: string;
  quantity: number;
  stateCode: number;
  updateDelete: "update" | "delete";
  leadtimeToShip: number;
}

const VALID_CSV_PROFILES = new Set<MiraklCsvProfile>(["standard", "mediamarkt", "es_fiscal"]);

/** Resolves effective CSV profile allowing per-store override in extra_settings.csv_profile. */
export function resolveMiraklCsvProfile(
  defaultProfile: MiraklCsvProfile,
  extraSettings?: Record<string, unknown> | null
): MiraklCsvProfile {
  const raw = String(extraSettings?.csv_profile ?? "").trim() as MiraklCsvProfile;
  return VALID_CSV_PROFILES.has(raw) ? raw : defaultProfile;
}

/** Picks per-environment custom Mirakl URL override, falling back to legacy custom_api_url. */
export function pickMiraklCustomUrlForEnv(
  extraSettings: Record<string, unknown> | null | undefined,
  environment: MiraklEnvironment
): string {
  if (!extraSettings) return "";
  const envUrl =
    environment === "prod" ? extraSettings.prod_api_url : extraSettings.test_api_url;
  const trimmedEnv = typeof envUrl === "string" ? envUrl.trim() : "";
  if (trimmedEnv) return trimmedEnv;
  return typeof extraSettings.custom_api_url === "string"
    ? extraSettings.custom_api_url.trim()
    : "";
}

/** Resolves configurable standard VAT rate string from extra_settings.default_vat_rate. */
export function resolveMiraklDefaultVatRate(extraSettings?: Record<string, unknown> | null): string {
  const raw = String(extraSettings?.default_vat_rate ?? "21").trim();
  return resolveMiraklVatRate(raw || "21", undefined, "21");
}

/** Resolves configurable digital levy (canon) settings from extra_settings. */
export function resolveMiraklCanonConfig(extraSettings?: Record<string, unknown> | null): {
  defaultCanonEur: number;
  canonNewOnly: boolean;
} {
  const num = Number(extraSettings?.default_canon_eur ?? 0);
  const defaultCanonEur = Number.isFinite(num) && num >= 0 && num <= 500 ? num : 0;
  const canonNewOnly = extraSettings?.canon_new_only !== false;
  return { defaultCanonEur, canonNewOnly };
}
