import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeIdealoConfigDiff,
  computeKuantoKustaConfigDiff,
  computeMiraklConfigDiff,
} from "./configDiff.ts";
import type { IdealoConfigPublic } from "./idealo/types.ts";
import type { KuantoKustaConfigPublic } from "./kuantokusta/types.ts";
import type { StoreMarketplaceConfigPublic } from "./mirakl/types.ts";

const baseMirakl: StoreMarketplaceConfigPublic = {
  store_id: "store-1",
  channel_key: "pccomponentes",
  enabled: true,
  environment: "prod",
  shop_id: null,
  condition_attribute: "pa_estado",
  condition_mappings: { Nuevo: 11, Excelente: 2 },
  ean_priority: ["ean_pccomponentes", "ean"],
  require_valid_ean: true,
  category_filter_mode: "include",
  selected_categories: ["10", "20"],
  price_markup_pct: 10,
  price_strategy: "prefer_sale",
  round_strategy: "95",
  min_stock_threshold: 1,
  leadtime_to_ship: 1,
  extra_settings: { category_margins: { Smartphones: { rate_new: 7, rate_refurbished: 9 } } },
  has_api_key: true,
  api_key_last4: "9876",
  last_sync_at: null,
  last_sync_status: "idle",
  last_sync_summary: {},
};

const baseIdealo: IdealoConfigPublic = {
  store_id: "store-1",
  store_slug: "movilines",
  module_enabled: true,
  enabled: true,
  condition_attribute: "pa_estado",
  ean_priority: ["ean_idealo", "ean"],
  require_valid_ean: true,
  category_filter_mode: "all",
  selected_categories: [],
  min_stock_threshold: 1,
  has_feed_token: true,
  feed_token: "abc123",
  extra_settings: {
    cpc_eur: 0.31,
    delivery_time: "24/48h",
    shipping_cost_eur: 7.44,
    free_shipping_threshold_eur: 100,
    require_feed_token: true,
    use_click_tracker: true,
    strip_title_after_dash: false,
    utm_source: "idealo",
    utm_medium: "cpc",
    utm_campaign: "idealo",
    condition_mappings_idealo: {
      Nuevo: { conditionType: "NEW", condition: "", exclude: false, stripTitleAfterDash: true },
    },
  },
};

describe("computeMiraklConfigDiff", () => {
  it("returns zero changes for equivalent configs regardless of array/key order", () => {
    const cloned: StoreMarketplaceConfigPublic = {
      ...baseMirakl,
      selected_categories: ["20", "10"],
      condition_mappings: { Excelente: 2, Nuevo: 11 },
    };
    const diff = computeMiraklConfigDiff(baseMirakl, cloned, "");
    assert.equal(diff.totalChanges, 0);
    assert.equal(diff.changedFields.size, 0);
  });

  it("tracks changes across publicacion, reglas, mapeo and pending API key", () => {
    const draft: StoreMarketplaceConfigPublic = {
      ...baseMirakl,
      environment: "test",
      price_markup_pct: 12,
      min_stock_threshold: 3,
      condition_mappings: { Nuevo: 11, Excelente: 1 },
    };
    const diff = computeMiraklConfigDiff(baseMirakl, draft, "new-secret-key");
    assert.equal(diff.totalChanges, 5);
    assert.equal(diff.byTab.publicacion, 2);
    assert.equal(diff.byTab.reglas, 2);
    assert.equal(diff.byTab.mapeo, 1);
    assert.ok(diff.changedFields.has("api_key"));
    assert.ok(diff.changedFields.has("price_markup_pct"));
  });

  it("tracks strike_price_type changes under reglas tab for MediaMarkt", () => {
    const draft: StoreMarketplaceConfigPublic = {
      ...baseMirakl,
      channel_key: "mediamarkt",
      extra_settings: {
        ...baseMirakl.extra_settings,
        strike_price_type: "recommended-retail-price",
      },
    };
    const diff = computeMiraklConfigDiff(baseMirakl, draft, "");
    assert.equal(diff.totalChanges, 1);
    assert.equal(diff.byTab.reglas, 1);
    assert.ok(diff.changedFields.has("strike_price_type"));

    // Restoring MediaMarkt default strike_price_type against undefined saved extra_settings produces 0 diff
    const mmSaved: StoreMarketplaceConfigPublic = { ...baseMirakl, channel_key: "mediamarkt" };
    const mmRestored: StoreMarketplaceConfigPublic = {
      ...mmSaved,
      extra_settings: { ...mmSaved.extra_settings, strike_price_type: "lowest-prior-price-according-to-state-law" },
    };
    assert.equal(computeMiraklConfigDiff(mmSaved, mmRestored, "").totalChanges, 0);
  });

  it("tracks per-env URLs, csv_profile, canon and default_vat_rate under expected tabs", () => {
    const mmBase: StoreMarketplaceConfigPublic = {
      ...baseMirakl,
      channel_key: "mediamarkt",
      extra_settings: { ...baseMirakl.extra_settings },
    };
    const mmEdited: StoreMarketplaceConfigPublic = {
      ...mmBase,
      extra_settings: {
        ...mmBase.extra_settings,
        prod_api_url: "https://mediamarkt-custom.mirakl.net",
        csv_profile: "es_fiscal",
        default_canon_eur: 1.1,
        canon_new_only: false,
        default_vat_rate: "23",
      },
    };
    const diff = computeMiraklConfigDiff(mmBase, mmEdited, "");
    assert.equal(diff.totalChanges, 5);
    assert.equal(diff.byTab.publicacion, 2);
    assert.equal(diff.byTab.reglas, 3);
    assert.ok(diff.changedFields.has("prod_api_url"));
    assert.ok(diff.changedFields.has("csv_profile"));
    assert.ok(diff.changedFields.has("default_canon_eur"));
    assert.ok(diff.changedFields.has("canon_new_only"));
    assert.ok(diff.changedFields.has("default_vat_rate"));
  });
});

describe("computeIdealoConfigDiff", () => {
  it("returns zero changes when identical", () => {
    const diff = computeIdealoConfigDiff(baseIdealo, structuredClone(baseIdealo));
    assert.equal(diff.totalChanges, 0);
  });

  it("counts field changes per tab and header toggle", () => {
    const draft = structuredClone(baseIdealo);
    draft.enabled = false;
    draft.extra_settings.cpc_eur = 0.35;
    draft.min_stock_threshold = 2;
    draft.extra_settings.use_click_tracker = false;
    const diff = computeIdealoConfigDiff(baseIdealo, draft);
    assert.equal(diff.totalChanges, 4);
    assert.equal(diff.byTab.reglas, 2);
    assert.equal(diff.byTab.publicacion, 1);
    assert.ok(diff.changedFields.has("enabled"));
    assert.ok(diff.changedFields.has("cpc_eur"));
    assert.ok(diff.changedFields.has("min_stock_threshold"));
  });
});

const baseKuantoKusta: KuantoKustaConfigPublic = {
  store_id: "store-1",
  store_slug: "zomvy",
  module_enabled: true,
  enabled: true,
  condition_attribute: "pa_estado",
  ean_priority: ["ean_kuantokusta", "ean"],
  require_valid_ean: false,
  category_filter_mode: "all",
  selected_categories: [],
  price_markup_pct: 7,
  price_strategy: "prefer_sale",
  round_strategy: "exact",
  min_stock_threshold: 1,
  has_feed_token: true,
  feed_token: "a1b2c3d4e5f60718293a4b5c6d7e8f90",
  extra_settings: {
    tariff_plan: "mkp",
    kms_environment: "prod",
    include_bnpl: false,
    commission_vat_pct: 0,
    shipping_cost_eur: 7.44,
    free_shipping_threshold_eur: 100,
    delivery_time: "2",
    id_suffix: "",
    default_family: "Dispositivos",
    strip_title_after_dash: false,
    utm_source: "kuantokusta",
    utm_medium: "cpa",
    utm_campaign: "kuantokusta",
    category_margins: { Dispositivos: { rate_new: 7, rate_refurbished: 9 } },
    condition_mappings_kk: {
      Nuevo: { condition: "Nuevo", is_new: true, exclude: false, stripTitleAfterDash: false },
    },
  },
};

describe("computeKuantoKustaConfigDiff", () => {
  it("returns zero changes when configs match", () => {
    const diff = computeKuantoKustaConfigDiff(baseKuantoKusta, structuredClone(baseKuantoKusta));
    assert.equal(diff.totalChanges, 0);
  });

  it("tracks changes across publicacion, reglas and mapeo", () => {
    const draft = structuredClone(baseKuantoKusta);
    draft.extra_settings.id_suffix = "001";
    draft.extra_settings.tariff_plan = "duo";
    draft.extra_settings.include_bnpl = true;
    draft.extra_settings.condition_mappings_kk.Excelente = {
      condition: "Grade A",
      is_new: false,
      exclude: false,
      stripTitleAfterDash: false,
    };
    const diff = computeKuantoKustaConfigDiff(baseKuantoKusta, draft);
    assert.equal(diff.totalChanges, 4);
    assert.equal(diff.byTab.publicacion, 1);
    assert.equal(diff.byTab.reglas, 2);
    assert.equal(diff.byTab.mapeo, 1);
    assert.ok(diff.changedFields.has("id_suffix"));
    assert.ok(diff.changedFields.has("tariff_plan"));
  });
});
