// Endtropia Hub — Marketplace Cron Sync Dispatcher Native Tests
// Verifies fail-closed gating for BackMarket & Mirakl, running task refresh/skip, and stale task recovery

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { runMarketplaceCronSync, STALE_RUNNING_MS } from "./cronSync.ts";

describe("runMarketplaceCronSync fail-closed gating & BackMarket support", () => {
  it("skips BackMarket when store_modules.marketplace_backmarket is false/missing, enabled is false, or store is inactive", async () => {
    const calls: string[] = [];
    const res = await runMarketplaceCronSync({
      configs: [
        { store_id: "store-mod-off", channel_key: "backmarket", enabled: true, last_sync_status: "idle", last_sync_at: null },
        { store_id: "store-mod-missing", channel_key: "backmarket", enabled: true, last_sync_status: "idle", last_sync_at: null },
        { store_id: "store-cfg-off", channel_key: "backmarket", enabled: false, last_sync_status: "idle", last_sync_at: null },
        { store_id: "store-inactive", channel_key: "backmarket", enabled: true, last_sync_status: "idle", last_sync_at: null },
      ],
      activeStoreIds: new Set(["store-mod-off", "store-mod-missing", "store-cfg-off"]),
      moduleStates: new Map([
        ["store-mod-off:marketplace_backmarket", false],
        ["store-cfg-off:marketplace_backmarket", true],
        ["store-inactive:marketplace_backmarket", true],
      ]),
      mirakl: {
        refreshStatus: async () => ({ status: "idle" }),
        executeSync: async () => {
          calls.push("mirakl");
          return { ok: true };
        },
      },
      backmarket: {
        refreshStatus: async ({ storeId }) => {
          calls.push(`bm-refresh:${storeId}`);
          return { status: "idle" };
        },
        executeSync: async ({ storeId }) => {
          calls.push(`bm-exec:${storeId}`);
          return { ok: true };
        },
      },
    });

    assert.equal(res.eligibleCount, 0);
    assert.deepEqual(res.results, []);
    assert.deepEqual(calls, []);
  });

  it("executes BackMarket sync when store is active, config enabled=true, and module marketplace_backmarket=true", async () => {
    const calls: string[] = [];
    const res = await runMarketplaceCronSync({
      configs: [
        { store_id: "s1", channel_key: "backmarket", enabled: true, last_sync_status: "idle", last_sync_at: null },
      ],
      activeStoreIds: new Set(["s1"]),
      moduleStates: new Map([["s1:marketplace_backmarket", true]]),
      mirakl: {
        refreshStatus: async () => ({ status: "idle" }),
        executeSync: async () => ({ ok: true }),
      },
      backmarket: {
        refreshStatus: async ({ storeId }) => {
          calls.push(`refresh:${storeId}`);
          return { status: "idle" };
        },
        executeSync: async ({ storeId }) => {
          calls.push(`exec:${storeId}`);
          return { ok: true };
        },
      },
    });

    assert.equal(res.eligibleCount, 1);
    assert.deepEqual(calls, ["exec:s1"]);
    assert.deepEqual(res.results, [{ storeId: "s1", channel: "backmarket", status: "success" }]);
  });

  it("refreshes running BackMarket task: skips if fresh & still running, runs if completed or stale", async () => {
    const nowMs = Date.UTC(2026, 10, 27, 12, 0, 0);
    const freshIso = new Date(nowMs - 5 * 60 * 1000).toISOString();
    const staleIso = new Date(nowMs - STALE_RUNNING_MS - 1000).toISOString();
    const calls: string[] = [];

    const res = await runMarketplaceCronSync({
      configs: [
        { store_id: "s-fresh", channel_key: "backmarket", enabled: true, last_sync_status: "running", last_sync_at: freshIso },
        { store_id: "s-done", channel_key: "backmarket", enabled: true, last_sync_status: "running", last_sync_at: freshIso },
        { store_id: "s-stale", channel_key: "backmarket", enabled: true, last_sync_status: "running", last_sync_at: staleIso },
      ],
      activeStoreIds: new Set(["s-fresh", "s-done", "s-stale"]),
      moduleStates: new Map([
        ["s-fresh:marketplace_backmarket", true],
        ["s-done:marketplace_backmarket", true],
        ["s-stale:marketplace_backmarket", true],
      ]),
      nowMs,
      mirakl: {
        refreshStatus: async () => ({ status: "idle" }),
        executeSync: async () => ({ ok: true }),
      },
      backmarket: {
        refreshStatus: async ({ storeId }) => {
          calls.push(`refresh:${storeId}`);
          return { status: storeId === "s-done" ? "success" : "running" };
        },
        executeSync: async ({ storeId }) => {
          calls.push(`exec:${storeId}`);
          return storeId === "s-stale" ? { ok: false, error: "Upstream 502" } : { ok: true };
        },
      },
    });

    assert.equal(res.eligibleCount, 3);
    assert.deepEqual(calls, [
      "refresh:s-fresh",
      "refresh:s-done",
      "exec:s-done",
      "refresh:s-stale",
      "exec:s-stale",
    ]);
    assert.deepEqual(res.results, [
      { storeId: "s-fresh", channel: "backmarket", status: "skipped", error: "Previous BackMarket task is still running" },
      { storeId: "s-done", channel: "backmarket", status: "success" },
      { storeId: "s-stale", channel: "backmarket", status: "failed", error: "Upstream 502" },
    ]);
  });
});
