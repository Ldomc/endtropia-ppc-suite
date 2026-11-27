// Endtropia Hub — Automated Marketplace Sync Cron Route Handler
// Triggered by external schedulers (e.g. n8n, Vercel Cron) via header secret only

import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { runMarketplaceCronSync, type CronMarketplaceConfigRow } from "@/lib/marketplaces/cronSync";
import {
  executeBackMarketSync,
  refreshBackMarketTaskStatus,
} from "@/lib/marketplaces/backmarket/syncExecutor";
import {
  executeMiraklChannelSync,
  refreshMiraklImportStatus,
} from "@/lib/marketplaces/mirakl/syncExecutor";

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
      .select("store_id, channel_key, enabled, last_sync_status, last_sync_at")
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

  const { eligibleCount, results } = await runMarketplaceCronSync({
    configs: configsRes.data as CronMarketplaceConfigRow[],
    activeStoreIds,
    moduleStates,
    mirakl: {
      refreshStatus: ({ storeId, channelKey }) => refreshMiraklImportStatus({ storeId, channelKey, admin }),
      executeSync: ({ storeId, channelKey }) => executeMiraklChannelSync({ storeId, channelKey, admin }),
    },
    backmarket: {
      refreshStatus: ({ storeId }) => refreshBackMarketTaskStatus({ storeId, admin }),
      executeSync: ({ storeId }) => executeBackMarketSync({ storeId, admin }),
    },
  });

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    total_eligible: eligibleCount,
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
