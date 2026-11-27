import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MODULE_CATEGORY_META,
  MODULE_CATEGORY_ORDER,
  MODULE_REGISTRY,
  computeModuleStats,
  filterModules,
  isKnownModule,
  resolveModuleEnabled,
  type ModuleStateItem,
} from "./moduleRegistry.ts";

function buildStoreModules(dbState: Record<string, boolean>): ModuleStateItem[] {
  const map = new Map(Object.entries(dbState));
  return Object.values(MODULE_REGISTRY).map((def) => ({
    ...def,
    enabled: resolveModuleEnabled(def, map),
  }));
}

describe("moduleRegistry SaaS governance", () => {
  it("classifies 18 implemented and 7 unimplemented modules accurately", () => {
    const all = Object.values(MODULE_REGISTRY);
    const implemented = all.filter((m) => m.implemented);
    const upcoming = all.filter((m) => !m.implemented);

    assert.equal(all.length, 25);
    assert.equal(implemented.length, 18);
    assert.equal(upcoming.length, 7);
    assert.deepEqual(
      upcoming.map((m) => m.key).sort(),
      [
        "abandoned_cart",
        "cookies_consent",
        "google_reviews",
        "incident_center",
        "marketplace_wallapop",
        "post_purchase_reviews",
        "social_auto_post",
      ]
    );
    for (const key of [
      "marketplace_worten",
      "marketplace_elcorteingles",
      "marketplace_conforama",
      "marketplace_decathlon",
      "marketplace_pixmania",
    ]) {
      assert.equal(MODULE_REGISTRY[key]?.implemented, true);
      assert.equal(MODULE_REGISTRY[key]?.badgeHint, "Requiere OF61/AF01");
    }
  });

  it("uses exact category order and labels", () => {
    assert.deepEqual(MODULE_CATEGORY_ORDER, ["base", "marketplace", "marketing", "operations"]);
    assert.equal(MODULE_CATEGORY_META.base.label, "Base");
    assert.equal(MODULE_CATEGORY_META.marketplace.label, "Marketplaces");
    assert.equal(MODULE_CATEGORY_META.marketing.label, "Feeds & Marketing");
    assert.equal(MODULE_CATEGORY_META.operations.label, "Operaciones");
  });

  it("resolves legacyKeys (channel_pccomponentes) and forces unimplemented modules off", () => {
    const map = new Map<string, boolean>([
      ["channel_pccomponentes", true],
      ["incident_center", true], // stale row must still fail closed
    ]);
    assert.equal(resolveModuleEnabled(MODULE_REGISTRY.marketplace_pccomponentes!, map), true);
    assert.equal(resolveModuleEnabled(MODULE_REGISTRY.incident_center!, map), false);

    const disabledLegacy = new Map<string, boolean>([["channel_pccomponentes", false]]);
    assert.equal(resolveModuleEnabled(MODULE_REGISTRY.marketplace_pccomponentes!, disabledLegacy), false);
  });

  it("computes per-store counters and filters by query, category, and status", () => {
    const items = buildStoreModules({
      woo_sync: true,
      stock_reconciliation: true,
      channel_pccomponentes: true,
      feed_google_shopping: true,
    });

    const stats = computeModuleStats(items);
    assert.equal(stats.total, 25);
    assert.equal(stats.implemented, 18);
    assert.equal(stats.upcoming, 7);
    assert.equal(stats.active, 4);
    assert.equal(stats.byCategory.base.active, 1);
    assert.equal(stats.byCategory.marketplace.active, 1);
    assert.equal(stats.byCategory.marketing.active, 1);
    assert.equal(stats.byCategory.operations.active, 1);

    assert.equal(filterModules(items, { status: "enabled" }).length, 4);
    assert.equal(filterModules(items, { status: "upcoming" }).length, 7);
    assert.equal(filterModules(items, { status: "disabled" }).length, 14);
    assert.equal(filterModules(items, { category: "marketplace", query: "of61" }).length, 5);
    assert.equal(filterModules(items, { query: "pccomponentes" })[0]?.key, "marketplace_pccomponentes");
  });

  it("rejects prototype keys in isKnownModule and accepts real registry keys", () => {
    assert.equal(isKnownModule("toString"), false);
    assert.equal(isKnownModule("constructor"), false);
    assert.equal(isKnownModule("__proto__"), false);
    assert.equal(isKnownModule("unknown_module"), false);
    assert.equal(isKnownModule("woo_sync"), true);
    assert.equal(isKnownModule("order_auto_accept"), true);
  });
});
