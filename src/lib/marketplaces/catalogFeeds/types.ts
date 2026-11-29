// Endtropia Hub — Catalog & AI Commerce Feeds Types & Registry (Isla 5C-2: M11B)
// Covers Google Shopping (XML RSS 2.0), Meta Catalog (XML RSS 2.0), and OpenAI Product Feed (JSONL)

import { z } from "zod";
import type { CapabilityFeedExtension } from "../shared/feedParsing.ts";

export const catalogFeedChannelKeySchema = z.enum([
  "google_shopping",
  "meta_catalog",
  "openai_feed",
]);
export type CatalogFeedChannelKey = z.infer<typeof catalogFeedChannelKeySchema>;

export interface CatalogFeedChannelDefinition {
  key: CatalogFeedChannelKey;
  label: string;
  moduleKey: string;
  ext: CapabilityFeedExtension;
  formatLabel: "XML" | "JSONL";
  contentType: string;
  defaultEanPriority: string[];
  defaultUtmSource: string;
  defaultUtmMedium: string;
  defaultUtmCampaign: string;
}

export const CATALOG_FEED_CHANNELS: Record<CatalogFeedChannelKey, CatalogFeedChannelDefinition> = {
  google_shopping: {
    key: "google_shopping",
    label: "Google Shopping",
    moduleKey: "feed_google_shopping",
    ext: "xml",
    formatLabel: "XML",
    contentType: "application/xml; charset=utf-8",
    defaultEanPriority: ["ean_google", "ean", "global_unique_id"],
    defaultUtmSource: "google",
    defaultUtmMedium: "shopping",
    defaultUtmCampaign: "endtropia-merchant-feed",
  },
  meta_catalog: {
    key: "meta_catalog",
    label: "Meta Catalog",
    moduleKey: "feed_meta_shop",
    ext: "xml",
    formatLabel: "XML",
    contentType: "application/xml; charset=utf-8",
    defaultEanPriority: ["ean_meta", "ean", "global_unique_id"],
    defaultUtmSource: "meta",
    defaultUtmMedium: "catalog",
    defaultUtmCampaign: "endtropia-meta-feed",
  },
  openai_feed: {
    key: "openai_feed",
    label: "OpenAI Product Feed",
    moduleKey: "feed_openai_shopping",
    ext: "jsonl",
    formatLabel: "JSONL",
    contentType: "application/x-ndjson; charset=utf-8",
    defaultEanPriority: ["ean_openai", "ean", "global_unique_id"],
    defaultUtmSource: "chatgpt",
    defaultUtmMedium: "agentic_commerce",
    defaultUtmCampaign: "endtropia-openai-feed",
  },
};

export function isCatalogFeedChannelKey(value: string): value is CatalogFeedChannelKey {
  return value in CATALOG_FEED_CHANNELS;
}

export function getCatalogFeedChannel(value: string): CatalogFeedChannelDefinition | null {
  return isCatalogFeedChannelKey(value) ? CATALOG_FEED_CHANNELS[value] : null;
}

export const catalogConditionSchema = z.enum(["new", "refurbished", "used"]);
export type CatalogConditionValue = z.infer<typeof catalogConditionSchema>;

export const categoryMarginRuleSchema = z.object({
  rate_new: z.coerce.number().min(0).max(95),
  rate_refurbished: z.coerce.number().min(0).max(95).optional(),
});

export const catalogFeedExtraSettingsSchema = z.object({
  condition_mappings: z.record(catalogConditionSchema).default({}),
  category_margins: z.record(categoryMarginRuleSchema).default({}),
  category_google_categories: z.record(z.string().trim().max(250)).default({}),
  emit_out_of_stock: z.boolean().default(false),
  shipping_cost_eur: z.coerce.number().min(0).max(999).default(0),
  free_shipping_threshold_eur: z.coerce.number().min(0).max(99999).default(0),
  shipping_country: z.string().trim().min(2).max(4).default("ES"),
  currency: z.string().trim().length(3).default("EUR"),
  default_brand: z.string().trim().max(120).default(""),
  google_product_category: z.string().trim().max(250).default(""),
  enable_utms: z.boolean().default(true),
  utm_source: z.string().trim().max(80).default(""),
  utm_medium: z.string().trim().max(80).default(""),
  utm_campaign: z.string().trim().max(120).default(""),
  strip_title_after_dash: z.boolean().default(false),
  enable_checkout: z.boolean().default(false),
});

export type CatalogFeedExtraSettings = z.infer<typeof catalogFeedExtraSettingsSchema>;

export const catalogFeedConfigInputSchema = z.object({
  enabled: z.boolean().default(false),
  condition_attribute: z.string().trim().min(1).max(64).default("pa_estado"),
  ean_priority: z.array(z.string().trim().min(1)).default(["ean", "global_unique_id"]),
  require_valid_ean: z.boolean().default(false),
  category_filter_mode: z.enum(["all", "include", "exclude"]).default("all"),
  selected_categories: z.array(z.string()).default([]),
  price_markup_pct: z.coerce.number().min(0).max(95).default(0),
  price_strategy: z.enum(["prefer_sale", "regular_only"]).default("prefer_sale"),
  round_strategy: z.enum(["exact", "95", "99"]).default("exact"),
  min_stock_threshold: z.coerce.number().int().min(1).max(1000).default(1),
  extra_settings: catalogFeedExtraSettingsSchema.default({}),
});

export type CatalogFeedConfigInput = z.infer<typeof catalogFeedConfigInputSchema>;

export interface CatalogFeedConfigPublic extends CatalogFeedConfigInput {
  channel_key: CatalogFeedChannelKey;
  store_id: string;
  store_slug: string;
  module_enabled: boolean;
  has_feed_token: boolean;
  feed_token: string | null;
}

export interface CatalogFeedStats {
  total: number;
  exported: number;
  skippedVariable: number;
  skippedOutOfStock: number;
  skippedCategory: number;
  skippedUnmappedCondition: number;
  skippedEan: number;
  skippedNoUrl: number;
  skippedInvalidPrice: number;
}

export function parseCatalogFeedExtraSettings(
  raw: unknown,
  channelKey?: CatalogFeedChannelKey
): CatalogFeedExtraSettings {
  const parsed = catalogFeedExtraSettingsSchema.safeParse(raw ?? {});
  const data = parsed.success ? parsed.data : catalogFeedExtraSettingsSchema.parse({});
  if (channelKey) {
    const def = CATALOG_FEED_CHANNELS[channelKey];
    return {
      ...data,
      utm_source: data.utm_source || def.defaultUtmSource,
      utm_medium: data.utm_medium || def.defaultUtmMedium,
      utm_campaign: data.utm_campaign || def.defaultUtmCampaign,
      shipping_country: data.shipping_country.toUpperCase(),
      currency: data.currency.toUpperCase(),
    };
  }
  return {
    ...data,
    shipping_country: data.shipping_country.toUpperCase(),
    currency: data.currency.toUpperCase(),
  };
}

export function findCatalogConditionCaseInsensitive(
  mappings: Record<string, CatalogConditionValue>,
  term: string
): { key: string; condition: CatalogConditionValue } | null {
  if (mappings[term] != null) return { key: term, condition: mappings[term] };
  const lower = term.trim().toLowerCase();
  if (!lower) return null;
  const hit = Object.entries(mappings).find(([k]) => k.trim().toLowerCase() === lower);
  return hit ? { key: hit[0], condition: hit[1] } : null;
}
