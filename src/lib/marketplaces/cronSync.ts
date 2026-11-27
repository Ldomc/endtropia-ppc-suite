// Endtropia Hub — Pure Marketplace Cron Sync Dispatcher
// Coordinates Mirakl & BackMarket sync runs with fail-closed gating and stale-task recovery

import { getMiraklChannel, isMiraklChannelKey, type MiraklChannelKey } from "./registry.ts";

export const STALE_RUNNING_MS = 30 * 60 * 1000;

export interface CronMarketplaceConfigRow {
  store_id: string;
  channel_key: string;
  enabled: boolean;
  last_sync_status: string | null;
  last_sync_at: string | null;
}

export interface CronSyncItemResult {
  storeId: string;
  channel: string;
  status: "success" | "skipped" | "failed";
  import_id?: number;
  error?: string;
}

export interface MiraklCronExecutors {
  refreshStatus: (params: { storeId: string; channelKey: MiraklChannelKey }) => Promise<{ status: string }>;
  executeSync: (params: { storeId: string; channelKey: MiraklChannelKey }) => Promise<{
    ok: boolean;
    import_id?: number;
    error?: string;
  }>;
}

export interface BackMarketCronExecutors {
  refreshStatus: (params: { storeId: string }) => Promise<{ status: string }>;
  executeSync: (params: { storeId: string }) => Promise<{ ok: boolean; error?: string }>;
}

export interface RunMarketplaceCronSyncParams {
  configs: CronMarketplaceConfigRow[];
  activeStoreIds: Set<string>;
  moduleStates: Map<string, boolean>;
  nowMs?: number;
  staleRunningMs?: number;
  mirakl: MiraklCronExecutors;
  backmarket: BackMarketCronExecutors;
}

function isRunningTaskStale(lastSyncAt: string | null, nowMs: number, staleRunningMs: number): boolean {
  const lastSyncMs = lastSyncAt ? new Date(lastSyncAt).getTime() : 0;
  return !lastSyncMs || Number.isNaN(lastSyncMs) || nowMs - lastSyncMs > staleRunningMs;
}

async function runChannelWithRefresh(params: {
  cfg: CronMarketplaceConfigRow;
  channel: string;
  nowMs: number;
  staleRunningMs: number;
  runningError: string;
  refreshStatus: () => Promise<{ status: string }>;
  executeSync: () => Promise<{ ok: boolean; import_id?: number; error?: string }>;
}): Promise<CronSyncItemResult> {
  const { cfg, channel, nowMs, staleRunningMs, runningError, refreshStatus, executeSync } = params;
  try {
    if (cfg.last_sync_status === "running") {
      const refreshed = await refreshStatus();
      if (refreshed.status === "running" && !isRunningTaskStale(cfg.last_sync_at, nowMs, staleRunningMs)) {
        return { storeId: cfg.store_id, channel, status: "skipped", error: runningError };
      }
    }
    const syncRes = await executeSync();
    if (!syncRes.ok) {
      return { storeId: cfg.store_id, channel, status: "failed", error: syncRes.error };
    }
    return syncRes.import_id !== undefined
      ? { storeId: cfg.store_id, channel, status: "success", import_id: syncRes.import_id }
      : { storeId: cfg.store_id, channel, status: "success" };
  } catch (err) {
    return {
      storeId: cfg.store_id,
      channel,
      status: "failed",
      error: err instanceof Error ? err.message : "Unexpected execution error",
    };
  }
}

export async function runMarketplaceCronSync(params: RunMarketplaceCronSyncParams): Promise<{
  eligibleCount: number;
  results: CronSyncItemResult[];
}> {
  const {
    configs,
    activeStoreIds,
    moduleStates,
    nowMs = Date.now(),
    staleRunningMs = STALE_RUNNING_MS,
    mirakl,
    backmarket,
  } = params;

  const results: CronSyncItemResult[] = [];
  let eligibleCount = 0;

  for (const cfg of configs) {
    if (cfg.enabled !== true || !activeStoreIds.has(cfg.store_id)) continue;

    if (isMiraklChannelKey(cfg.channel_key)) {
      const channelKey = cfg.channel_key;
      const channelDef = getMiraklChannel(channelKey);
      if (!channelDef) continue;
      if (!channelDef.moduleKeys.some((k) => moduleStates.get(`${cfg.store_id}:${k}`) === true)) continue;
      eligibleCount += 1;
      results.push(
        await runChannelWithRefresh({
          cfg,
          channel: channelKey,
          nowMs,
          staleRunningMs,
          runningError: "Previous Mirakl import is still running",
          refreshStatus: () => mirakl.refreshStatus({ storeId: cfg.store_id, channelKey }),
          executeSync: () => mirakl.executeSync({ storeId: cfg.store_id, channelKey }),
        })
      );
      continue;
    }

    if (cfg.channel_key === "backmarket") {
      if (moduleStates.get(`${cfg.store_id}:marketplace_backmarket`) !== true) continue;
      eligibleCount += 1;
      results.push(
        await runChannelWithRefresh({
          cfg,
          channel: "backmarket",
          nowMs,
          staleRunningMs,
          runningError: "Previous BackMarket task is still running",
          refreshStatus: () => backmarket.refreshStatus({ storeId: cfg.store_id }),
          executeSync: () => backmarket.executeSync({ storeId: cfg.store_id }),
        })
      );
    }
  }

  return { eligibleCount, results };
}
