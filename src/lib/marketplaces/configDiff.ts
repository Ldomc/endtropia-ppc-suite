// Endtropia Hub — Pure Dirty-State Diff Helper for Marketplace Channel Configurations
// Tracks unsaved changes per tab and field for sticky save bar & visual field highlights

import type { IdealoConfigPublic } from "./idealo/types.ts";
import type { KuantoKustaConfigPublic } from "./kuantokusta/types.ts";
import type { CatalogFeedConfigPublic } from "./catalogFeeds/types.ts";
import {
  computeMiraklConfigDiff,
  recordConfigChange as recordChange,
  sameStringSet,
  stableStringify,
  type ChannelConfigDiff,
} from "./mirakl/configDiff.ts";

export { computeMiraklConfigDiff, type ChannelConfigDiff };

export function computeIdealoConfigDiff(
  saved: IdealoConfigPublic | null,
  draft: IdealoConfigPublic | null
): ChannelConfigDiff {
  const diff: ChannelConfigDiff = { totalChanges: 0, byTab: {}, changedFields: new Set() };
  if (!saved || !draft) return diff;

  if (saved.enabled !== draft.enabled) recordChange(diff, "enabled");

  // Publicación
  if (saved.extra_settings.use_click_tracker !== draft.extra_settings.use_click_tracker) {
    recordChange(diff, "use_click_tracker", "publicacion");
  }
  if (saved.extra_settings.strip_title_after_dash !== draft.extra_settings.strip_title_after_dash) {
    recordChange(diff, "strip_title_after_dash", "publicacion");
  }
  if (saved.category_filter_mode !== draft.category_filter_mode) {
    recordChange(diff, "category_filter_mode", "publicacion");
  }
  if (!sameStringSet(saved.selected_categories, draft.selected_categories)) {
    recordChange(diff, "selected_categories", "publicacion");
  }

  // Reglas
  if (Number(saved.extra_settings.cpc_eur) !== Number(draft.extra_settings.cpc_eur)) {
    recordChange(diff, "cpc_eur", "reglas");
  }
  if (
    Number(saved.extra_settings.shipping_cost_eur) !==
    Number(draft.extra_settings.shipping_cost_eur)
  ) {
    recordChange(diff, "shipping_cost_eur", "reglas");
  }
  if (
    Number(saved.extra_settings.free_shipping_threshold_eur) !==
    Number(draft.extra_settings.free_shipping_threshold_eur)
  ) {
    recordChange(diff, "free_shipping_threshold_eur", "reglas");
  }
  if (saved.extra_settings.delivery_time !== draft.extra_settings.delivery_time) {
    recordChange(diff, "delivery_time", "reglas");
  }
  if (Number(saved.min_stock_threshold) !== Number(draft.min_stock_threshold)) {
    recordChange(diff, "min_stock_threshold", "reglas");
  }
  if (saved.extra_settings.utm_campaign !== draft.extra_settings.utm_campaign) {
    recordChange(diff, "utm_campaign", "reglas");
  }
  if (saved.require_valid_ean !== draft.require_valid_ean) {
    recordChange(diff, "require_valid_ean", "reglas");
  }

  // Mapeo de estados
  if (saved.condition_attribute !== draft.condition_attribute) {
    recordChange(diff, "condition_attribute", "mapeo");
  }
  if (
    stableStringify(saved.extra_settings.condition_mappings_idealo) !==
    stableStringify(draft.extra_settings.condition_mappings_idealo)
  ) {
    recordChange(diff, "condition_mappings_idealo", "mapeo");
  }

  return diff;
}

export function computeKuantoKustaConfigDiff(
  saved: KuantoKustaConfigPublic | null,
  draft: KuantoKustaConfigPublic | null
): ChannelConfigDiff {
  const diff: ChannelConfigDiff = { totalChanges: 0, byTab: {}, changedFields: new Set() };
  if (!saved || !draft) return diff;

  if (saved.enabled !== draft.enabled) recordChange(diff, "enabled");

  // Publicación
  if (saved.extra_settings.id_suffix !== draft.extra_settings.id_suffix) {
    recordChange(diff, "id_suffix", "publicacion");
  }
  if (saved.extra_settings.default_family !== draft.extra_settings.default_family) {
    recordChange(diff, "default_family", "publicacion");
  }
  if (saved.extra_settings.strip_title_after_dash !== draft.extra_settings.strip_title_after_dash) {
    recordChange(diff, "strip_title_after_dash", "publicacion");
  }
  if (saved.category_filter_mode !== draft.category_filter_mode) {
    recordChange(diff, "category_filter_mode", "publicacion");
  }
  if (!sameStringSet(saved.selected_categories, draft.selected_categories)) {
    recordChange(diff, "selected_categories", "publicacion");
  }

  // Reglas
  if (saved.extra_settings.tariff_plan !== draft.extra_settings.tariff_plan) {
    recordChange(diff, "tariff_plan", "reglas");
  }
  if (Number(saved.price_markup_pct) !== Number(draft.price_markup_pct)) {
    recordChange(diff, "price_markup_pct", "reglas");
  }
  if (saved.extra_settings.include_bnpl !== draft.extra_settings.include_bnpl) {
    recordChange(diff, "include_bnpl", "reglas");
  }
  if (Number(saved.extra_settings.commission_vat_pct) !== Number(draft.extra_settings.commission_vat_pct)) {
    recordChange(diff, "commission_vat_pct", "reglas");
  }
  if (saved.price_strategy !== draft.price_strategy) recordChange(diff, "price_strategy", "reglas");
  if (saved.round_strategy !== draft.round_strategy) recordChange(diff, "round_strategy", "reglas");
  if (Number(saved.extra_settings.shipping_cost_eur) !== Number(draft.extra_settings.shipping_cost_eur)) {
    recordChange(diff, "shipping_cost_eur", "reglas");
  }
  if (
    Number(saved.extra_settings.free_shipping_threshold_eur) !==
    Number(draft.extra_settings.free_shipping_threshold_eur)
  ) {
    recordChange(diff, "free_shipping_threshold_eur", "reglas");
  }
  if (saved.extra_settings.delivery_time !== draft.extra_settings.delivery_time) {
    recordChange(diff, "delivery_time", "reglas");
  }
  if (Number(saved.min_stock_threshold) !== Number(draft.min_stock_threshold)) {
    recordChange(diff, "min_stock_threshold", "reglas");
  }
  if (saved.extra_settings.utm_campaign !== draft.extra_settings.utm_campaign) {
    recordChange(diff, "utm_campaign", "reglas");
  }
  if (saved.require_valid_ean !== draft.require_valid_ean) {
    recordChange(diff, "require_valid_ean", "reglas");
  }
  if (
    stableStringify(saved.extra_settings.category_margins) !==
    stableStringify(draft.extra_settings.category_margins)
  ) {
    recordChange(diff, "category_margins", "reglas");
  }

  // Mapeo de estados
  if (saved.condition_attribute !== draft.condition_attribute) {
    recordChange(diff, "condition_attribute", "mapeo");
  }
  if (
    stableStringify(saved.extra_settings.condition_mappings_kk) !==
    stableStringify(draft.extra_settings.condition_mappings_kk)
  ) {
    recordChange(diff, "condition_mappings_kk", "mapeo");
  }

  return diff;
}

export function computeCatalogFeedConfigDiff(
  saved: CatalogFeedConfigPublic | null,
  draft: CatalogFeedConfigPublic | null
): ChannelConfigDiff {
  const diff: ChannelConfigDiff = { totalChanges: 0, byTab: {}, changedFields: new Set() };
  if (!saved || !draft) return diff;
  if (saved.enabled !== draft.enabled) recordChange(diff, "enabled");

  const exS = saved.extra_settings;
  const exD = draft.extra_settings;
  if (exS.strip_title_after_dash !== exD.strip_title_after_dash) recordChange(diff, "strip_title_after_dash", "publicacion");
  if (exS.emit_out_of_stock !== exD.emit_out_of_stock) recordChange(diff, "emit_out_of_stock", "publicacion");
  if (exS.enable_checkout !== exD.enable_checkout) recordChange(diff, "enable_checkout", "publicacion");
  if (saved.category_filter_mode !== draft.category_filter_mode) recordChange(diff, "category_filter_mode", "publicacion");
  if (!sameStringSet(saved.selected_categories, draft.selected_categories)) recordChange(diff, "selected_categories", "publicacion");

  const rulesChanged =
    Number(saved.price_markup_pct) !== Number(draft.price_markup_pct) ||
    saved.price_strategy !== draft.price_strategy ||
    saved.round_strategy !== draft.round_strategy ||
    Number(saved.min_stock_threshold) !== Number(draft.min_stock_threshold) ||
    saved.require_valid_ean !== draft.require_valid_ean ||
    Number(exS.shipping_cost_eur) !== Number(exD.shipping_cost_eur) ||
    Number(exS.free_shipping_threshold_eur) !== Number(exD.free_shipping_threshold_eur) ||
    exS.default_brand !== exD.default_brand ||
    exS.google_product_category !== exD.google_product_category ||
    exS.utm_campaign !== exD.utm_campaign ||
    stableStringify(exS.category_margins) !== stableStringify(exD.category_margins) ||
    stableStringify(exS.category_google_categories) !== stableStringify(exD.category_google_categories);
  if (rulesChanged) recordChange(diff, "feed_rules", "reglas");

  if (saved.condition_attribute !== draft.condition_attribute || stableStringify(exS.condition_mappings) !== stableStringify(exD.condition_mappings)) {
    recordChange(diff, "condition_mappings", "mapeo");
  }
  return diff;
}
