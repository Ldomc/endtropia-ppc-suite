// Endtropia Hub — Pure Dirty-State Diff Helper for Mirakl Channel Configurations
// Tracks unsaved changes per tab and field across Publicación, Reglas, and Mapeo

import type { ChannelTabId } from "../channelCatalog.ts";
import { getMiraklChannel } from "../registry.ts";
import {
  resolveMiraklCanonConfig,
  resolveMiraklCsvProfile,
  resolveMiraklDefaultVatRate,
  type StoreMarketplaceConfigPublic,
} from "./types.ts";

export interface ChannelConfigDiff {
  totalChanges: number;
  byTab: Partial<Record<ChannelTabId, number>>;
  changedFields: Set<string>;
}

export function stableStringify(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) return `[${value.map((v) => stableStringify(v)).join(",")}]`;
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a.localeCompare(b)
    );
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export function sameStringSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((val, idx) => val === sb[idx]);
}

export function recordConfigChange(
  diff: ChannelConfigDiff,
  field: string,
  tab?: ChannelTabId
): void {
  diff.totalChanges += 1;
  diff.changedFields.add(field);
  if (tab) {
    diff.byTab[tab] = (diff.byTab[tab] ?? 0) + 1;
  }
}

export function computeMiraklConfigDiff(
  saved: StoreMarketplaceConfigPublic | null,
  draft: StoreMarketplaceConfigPublic | null,
  pendingApiKey = ""
): ChannelConfigDiff {
  const diff: ChannelConfigDiff = { totalChanges: 0, byTab: {}, changedFields: new Set() };
  if (!saved || !draft) return diff;

  if (saved.enabled !== draft.enabled) recordConfigChange(diff, "enabled");

  // Publicación
  if (saved.environment !== draft.environment) recordConfigChange(diff, "environment", "publicacion");
  if ((saved.shop_id ?? "") !== (draft.shop_id ?? "")) recordConfigChange(diff, "shop_id", "publicacion");
  if (String(saved.extra_settings?.prod_api_url ?? "") !== String(draft.extra_settings?.prod_api_url ?? "")) {
    recordConfigChange(diff, "prod_api_url", "publicacion");
  }
  if (String(saved.extra_settings?.test_api_url ?? "") !== String(draft.extra_settings?.test_api_url ?? "")) {
    recordConfigChange(diff, "test_api_url", "publicacion");
  }
  if (String(saved.extra_settings?.custom_api_url ?? "") !== String(draft.extra_settings?.custom_api_url ?? "")) {
    recordConfigChange(diff, "custom_api_url", "publicacion");
  }
  const channelDef = getMiraklChannel(draft.channel_key);
  const defaultProfile = channelDef?.csvProfile ?? "standard";
  if (
    resolveMiraklCsvProfile(defaultProfile, saved.extra_settings) !==
    resolveMiraklCsvProfile(defaultProfile, draft.extra_settings)
  ) {
    recordConfigChange(diff, "csv_profile", "publicacion");
  }
  if (pendingApiKey.trim().length > 0) recordConfigChange(diff, "api_key", "publicacion");
  if (saved.category_filter_mode !== draft.category_filter_mode) {
    recordConfigChange(diff, "category_filter_mode", "publicacion");
  }
  if (!sameStringSet(saved.selected_categories, draft.selected_categories)) {
    recordConfigChange(diff, "selected_categories", "publicacion");
  }

  // Reglas
  if (Number(saved.price_markup_pct) !== Number(draft.price_markup_pct)) {
    recordConfigChange(diff, "price_markup_pct", "reglas");
  }
  if (saved.price_strategy !== draft.price_strategy) recordConfigChange(diff, "price_strategy", "reglas");
  if (saved.round_strategy !== draft.round_strategy) recordConfigChange(diff, "round_strategy", "reglas");
  if (Number(saved.min_stock_threshold) !== Number(draft.min_stock_threshold)) {
    recordConfigChange(diff, "min_stock_threshold", "reglas");
  }
  if (Number(saved.leadtime_to_ship) !== Number(draft.leadtime_to_ship)) {
    recordConfigChange(diff, "leadtime_to_ship", "reglas");
  }
  if (saved.require_valid_ean !== draft.require_valid_ean) {
    recordConfigChange(diff, "require_valid_ean", "reglas");
  }
  if (
    stableStringify(saved.extra_settings?.category_margins ?? {}) !==
    stableStringify(draft.extra_settings?.category_margins ?? {})
  ) {
    recordConfigChange(diff, "category_margins", "reglas");
  }
  const defaultStrike = channelDef?.defaultStrikePriceType ?? "";
  if (
    String(saved.extra_settings?.strike_price_type ?? defaultStrike) !==
    String(draft.extra_settings?.strike_price_type ?? defaultStrike)
  ) {
    recordConfigChange(diff, "strike_price_type", "reglas");
  }
  const savedCanon = resolveMiraklCanonConfig(saved.extra_settings);
  const draftCanon = resolveMiraklCanonConfig(draft.extra_settings);
  if (savedCanon.defaultCanonEur !== draftCanon.defaultCanonEur) {
    recordConfigChange(diff, "default_canon_eur", "reglas");
  }
  if (savedCanon.canonNewOnly !== draftCanon.canonNewOnly) {
    recordConfigChange(diff, "canon_new_only", "reglas");
  }
  if (
    resolveMiraklDefaultVatRate(saved.extra_settings) !==
    resolveMiraklDefaultVatRate(draft.extra_settings)
  ) {
    recordConfigChange(diff, "default_vat_rate", "reglas");
  }

  // Mapeo de estados
  if (saved.condition_attribute !== draft.condition_attribute) {
    recordConfigChange(diff, "condition_attribute", "mapeo");
  }
  if (stableStringify(saved.condition_mappings) !== stableStringify(draft.condition_mappings)) {
    recordConfigChange(diff, "condition_mappings", "mapeo");
  }

  return diff;
}
