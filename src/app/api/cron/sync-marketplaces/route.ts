// Endtropia Hub — Automated Marketplace Sync Cron Route Handler
// Triggered by external schedulers (e.g. n8n, Vercel Cron) via header secret only

import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { getMiraklChannel, isMiraklChannelKey } from "@/lib/marketplaces/registry";
import {
  executeMiraklChannelSync,
  refreshMiraklImportStatus,
} from "@/lib/marketplaces/mirakl/syncExecutor";

const STALE_RUNNING_MS = 30 * 60 * 1000;

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function verifyCronSecret(request: NextRequest): boolean {
  const configuredSecret = (process.env.CRON_SECRET || process.env.CRON_API_KEY || "").trim();
  if (!configuredSecret) {
    return process.env.NODE_ENV !== "production";
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    if (safeEqual(authHeader.slice(7).trim(), configuredSecret)) return true;
  }

  const customHeader = request.headers.get("x-cron-secret");
  if (customHeader && safeEqual(customHeader.trim(), configuredSecret)) return true;

  return false;
}

async function handleSyncCron(request: NextRequest) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: "Unauthorized: Invalid or missing cron secret." }, { status: 401 });
  }

  const admin = createInsForgeAdminClient();

  const [configsRes, activeStoresRes, modulesRes] = await Promise.all([
    admin.database
      .from("store_marketplace_configs")
      .select("store_id, channel_key, last_sync_status, last_sync_at")
      .eq("enabled", true),
    admin.database.from("stores").select("id").eq("active", true),
    admin.database.from("store_modules").select("store_id, module_key, enabled"),
  ]);

  if (configsRes.error || !configsRes.data) {
    return NextResponse.json({ error: "Failed to load enabled marketplace configs." }, { status: 500 });
  }

  const activeStoreIds = new Set((activeStoresRes.data || []).map((s: { id: string }) => s.id));
  const moduleStates = new Map<string, boolean>();
  for (const m of (modulesRes.data || []) as Array<{ store_id: string; module_key: string; enabled: boolean }>) {
    moduleStates.set(`${m.store_id}:${m.module_key}`, Boolean(m.enabled));
  }

  const results: Array<{
    storeId: string;
    channel: string;
    status: "success" | "skipped" | "failed";
    import_id?: number;
    error?: string;
  }> = [];

  for (const cfg of configsRes.data) {
    if (!activeStoreIds.has(cfg.store_id)) continue;

    if (isMiraklChannelKey(cfg.channel_key)) {
      const channelKey = cfg.channel_key;
      const channelDef = getMiraklChannel(channelKey);
      if (channelDef) {
        const states = channelDef.moduleKeys
          .map((k) => moduleStates.get(`${cfg.store_id}:${k}`))
          .filter((v): v is boolean => v !== undefined);
        if (states.length > 0 && !states.some(Boolean)) continue;
      }
      try {
        // Resolve any pending running import first via OF02 so unattended crons never deadlock
        if (cfg.last_sync_status === "running") {
          const refreshed = await refreshMiraklImportStatus({ storeId: cfg.store_id, channelKey, admin });
          const lastSyncMs = cfg.last_sync_at ? new Date(cfg.last_sync_at).getTime() : 0;
          const isStale = !lastSyncMs || Date.now() - lastSyncMs > STALE_RUNNING_MS;
          if (refreshed.status === "running" && !isStale) {
            results.push({
              storeId: cfg.store_id,
              channel: channelKey,
              status: "skipped",
              error: "Previous Mirakl import is still running",
            });
            continue;
          }
        }

        const syncRes = await executeMiraklChannelSync({ storeId: cfg.store_id, channelKey, admin });
        results.push(
          syncRes.ok
            ? { storeId: cfg.store_id, channel: channelKey, status: "success", import_id: syncRes.import_id }
            : { storeId: cfg.store_id, channel: channelKey, status: "failed", error: syncRes.error }
        );
      } catch (err) {
        results.push({
          storeId: cfg.store_id,
          channel: channelKey,
          status: "failed",
          error: err instanceof Error ? err.message : "Unexpected execution error",
        });
      }
    }
  }

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    total_eligible: configsRes.data.length,
    processed: results.length,
    results,
  });
}

export async function GET(request: NextRequest) {
  return handleSyncCron(request);
}

export async function POST(request: NextRequest) {
  return handleSyncCron(request);
}
