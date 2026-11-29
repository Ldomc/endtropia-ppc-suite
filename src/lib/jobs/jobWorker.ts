// Endtropia Hub — PostgreSQL System Jobs Worker & Enqueuer (Server-Only)
// Executes marketplace_sync, marketplace_poll, and orders_process out of HTTP request hot paths

import type { createInsForgeAdminClient } from "@/lib/insforge/server";
import { buildStoreMetricsPrefix, storeCache } from "@/lib/cache/storeCache";
import { executeBackMarketSync, refreshBackMarketTaskStatus } from "@/lib/marketplaces/backmarket/syncExecutor";
import { executeMiraklChannelSync, refreshMiraklImportStatus } from "@/lib/marketplaces/mirakl/syncExecutor";
import { processStoreMarketplaceOrders } from "@/lib/marketplaces/orders/orderEngine";
import { getMiraklChannel, isMiraklChannelKey } from "@/lib/marketplaces/registry";
import { processJobsBatchCore, type JobBatchSummary } from "./queueCore";
import { marketplaceJobPayloadSchema, type SystemJobRecord, type SystemJobType } from "./types";

type AdminClient = ReturnType<typeof createInsForgeAdminClient>;

export async function enqueueSystemJob(params: {
  admin: AdminClient;
  storeId: string;
  jobType: SystemJobType;
  payload?: Record<string, unknown>;
  idempotencyKey?: string;
  runAtIso?: string;
  maxAttempts?: number;
}): Promise<{ enqueued: boolean; deduplicated?: boolean }> {
  const { admin, storeId, jobType, payload = {}, idempotencyKey, runAtIso, maxAttempts = 5 } = params;

  if (idempotencyKey) {
    const { data: existing } = await admin.database
      .from("system_jobs")
      .select("id, status")
      .eq("idempotency_key", idempotencyKey)
      .maybeSingle();

    if (existing) {
      if (existing.status === "pending" || existing.status === "processing") {
        return { enqueued: false, deduplicated: true };
      }
      await admin.database
        .from("system_jobs")
        .update({
          payload,
          status: "pending",
          attempts: 0,
          max_attempts: maxAttempts,
          run_at: runAtIso ?? new Date().toISOString(),
          last_error: null,
        })
        .eq("id", existing.id);
      return { enqueued: true, deduplicated: false };
    }
  }

  const { error } = await admin.database.from("system_jobs").insert({
    store_id: storeId,
    job_type: jobType,
    payload,
    idempotency_key: idempotencyKey ?? null,
    status: "pending",
    max_attempts: maxAttempts,
    run_at: runAtIso ?? new Date().toISOString(),
  });
  if (error) {
    if (error.message.toLowerCase().includes("duplicate")) {
      return { enqueued: false, deduplicated: true };
    }
    throw new Error(`No se pudo encolar job ${jobType}: ${error.message}`);
  }
  return { enqueued: true };
}

export async function enqueueActiveMarketplaceSyncJobs(admin: AdminClient): Promise<{
  enqueued: number;
  deduplicated: number;
}> {
  const [configsRes, storesRes, modulesRes] = await Promise.all([
    admin.database.from("store_marketplace_configs").select("store_id, channel_key").eq("enabled", true),
    admin.database.from("stores").select("id").eq("active", true),
    admin.database.from("store_modules").select("store_id, module_key, enabled"),
  ]);

  const activeStores = new Set(((storesRes.data as Array<{ id: string }> | null) ?? []).map((s) => s.id));
  const enabledMods = new Set<string>();
  for (const m of (modulesRes.data as Array<{ store_id: string; module_key: string; enabled: boolean }> | null) ?? []) {
    if (m.enabled) enabledMods.add(`${m.store_id}:${m.module_key}`);
  }

  let enqueued = 0;
  let deduplicated = 0;
  for (const cfg of (configsRes.data as Array<{ store_id: string; channel_key: string }> | null) ?? []) {
    if (!activeStores.has(cfg.store_id)) continue;
    const isMirakl = isMiraklChannelKey(cfg.channel_key);
    const miraklDef = isMirakl ? getMiraklChannel(cfg.channel_key) : null;
    const allowed = isMirakl
      ? Boolean(miraklDef?.moduleKeys.some((k) => enabledMods.has(`${cfg.store_id}:${k}`)))
      : cfg.channel_key === "backmarket" && enabledMods.has(`${cfg.store_id}:marketplace_backmarket`);
    if (!allowed) continue;

    const res = await enqueueSystemJob({
      admin,
      storeId: cfg.store_id,
      jobType: "marketplace_sync",
      payload: { channel_key: cfg.channel_key },
      idempotencyKey: `sync:${cfg.store_id}:${cfg.channel_key}`,
    });
    if (res.enqueued) enqueued += 1;
    else if (res.deduplicated) deduplicated += 1;
  }
  return { enqueued, deduplicated };
}

async function executeClaimedJob(admin: AdminClient, job: SystemJobRecord): Promise<void> {
  if (job.job_type === "orders_process") {
    const res = await processStoreMarketplaceOrders({ storeId: job.store_id, admin });
    if (!res.ok) throw new Error(res.error || "Fallo procesando pedidos de tienda");
    return;
  }

  if (job.job_type === "refresh_daily_kpis") {
    const rawFrom =
      job.payload && typeof job.payload.from_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(job.payload.from_date)
        ? job.payload.from_date
        : null;
    const { error } = await admin.database.rpc("refresh_store_daily_kpis", {
      p_store_id: job.store_id,
      p_from_date: rawFrom,
    });
    if (error) throw new Error(error.message || "Fallo refrescando store_daily_kpis");
    await storeCache.invalidateCachePrefix(buildStoreMetricsPrefix(job.store_id));
    return;
  }

  const parsed = marketplaceJobPayloadSchema.safeParse(job.payload);
  if (!parsed.success) throw new Error(`Payload inválido para ${job.job_type}`);
  const channelKey = parsed.data.channel_key;

  if (job.job_type === "marketplace_sync") {
    if (isMiraklChannelKey(channelKey)) {
      const res = await executeMiraklChannelSync({ storeId: job.store_id, channelKey, admin });
      if (!res.ok) throw new Error(res.error || `Error Mirakl ${channelKey}`);
    } else if (channelKey === "backmarket") {
      const res = await executeBackMarketSync({ storeId: job.store_id, admin });
      if (!res.ok) throw new Error(res.error || "Error BackMarket sync");
    } else {
      throw new Error(`Canal no soportado en marketplace_sync: ${channelKey}`);
    }

    await enqueueSystemJob({
      admin,
      storeId: job.store_id,
      jobType: "marketplace_poll",
      payload: { channel_key: channelKey },
      idempotencyKey: `poll:${job.store_id}:${channelKey}`,
      runAtIso: new Date(Date.now() + 60_000).toISOString(),
    });
    return;
  }

  if (job.job_type === "marketplace_poll") {
    if (isMiraklChannelKey(channelKey)) {
      await refreshMiraklImportStatus({ storeId: job.store_id, channelKey, admin });
      return;
    }
    if (channelKey === "backmarket") {
      await refreshBackMarketTaskStatus({ storeId: job.store_id, admin });
      return;
    }
    throw new Error(`Canal no soportado en marketplace_poll: ${channelKey}`);
  }

  throw new Error(`job_type desconocido: ${job.job_type}`);
}

export async function runSystemJobsWorker(params: {
  admin: AdminClient;
  limit?: number;
}): Promise<JobBatchSummary> {
  const { admin, limit = 10 } = params;
  const { data, error } = await admin.database.rpc("claim_system_jobs", {
    p_limit: limit,
    p_stale_minutes: 15,
  });

  if (error) {
    throw new Error(`Error reclamando system_jobs: ${error.message}`);
  }

  const jobs = (Array.isArray(data) ? data : []) as SystemJobRecord[];
  return processJobsBatchCore(jobs, {
    executeJob: (job) => executeClaimedJob(admin, job),
    markCompleted: async (id) => {
      await admin.database.from("system_jobs").update({ status: "completed", last_error: null }).eq("id", id);
    },
    rescheduleRetry: async (id, nextRunAtIso, errMsg) => {
      await admin.database
        .from("system_jobs")
        .update({ status: "pending", run_at: nextRunAtIso, last_error: errMsg })
        .eq("id", id);
    },
    markFailed: async (id, errMsg) => {
      await admin.database.from("system_jobs").update({ status: "failed", last_error: errMsg }).eq("id", id);
    },
  });
}
