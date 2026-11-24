// Endtropia Hub — Automated Marketplace Sync Cron Route Handler
// Triggered by external schedulers (e.g. n8n, Vercel Cron, GitHub Actions)
// Supports GET and POST with secret token verification (x-cron-secret / Bearer / ?secret=)

import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { executePcComponentesSync } from "@/lib/marketplaces/mirakl/syncExecutor";

function verifyCronSecret(request: NextRequest): boolean {
  const configuredSecret = process.env.CRON_SECRET || process.env.CRON_API_KEY;
  if (!configuredSecret) {
    // In production, CRON_SECRET is required.
    return process.env.NODE_ENV !== "production";
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    if (authHeader.slice(7).trim() === configuredSecret) return true;
  }

  const customHeader = request.headers.get("x-cron-secret");
  if (customHeader && customHeader.trim() === configuredSecret) return true;

  const querySecret = request.nextUrl.searchParams.get("secret");
  if (querySecret && querySecret.trim() === configuredSecret) return true;

  return false;
}

async function handleSyncCron(request: NextRequest) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: "Unauthorized: Invalid or missing cron secret." }, { status: 401 });
  }

  const admin = createInsForgeAdminClient();

  // Find all active stores that have marketplace channels enabled
  const { data: activeConfigs, error: cfgError } = await admin.database
    .from("store_marketplace_configs")
    .select("store_id, channel_key, last_sync_status, last_sync_at")
    .eq("enabled", true);

  if (cfgError || !activeConfigs) {
    return NextResponse.json({ error: "Failed to load enabled marketplace configs." }, { status: 500 });
  }

  const results: Array<{
    storeId: string;
    channel: string;
    status: "success" | "skipped" | "failed";
    import_id?: number;
    error?: string;
  }> = [];

  for (const cfg of activeConfigs) {
    // Avoid re-triggering if a sync is currently running
    if (cfg.last_sync_status === "running") {
      results.push({
        storeId: cfg.store_id,
        channel: cfg.channel_key,
        status: "skipped",
        error: "Previous sync is currently in progress",
      });
      continue;
    }

    if (cfg.channel_key === "pccomponentes") {
      try {
        const syncRes = await executePcComponentesSync({ storeId: cfg.store_id, admin });
        if (syncRes.ok) {
          results.push({
            storeId: cfg.store_id,
            channel: cfg.channel_key,
            status: "success",
            import_id: syncRes.import_id,
          });
        } else {
          results.push({
            storeId: cfg.store_id,
            channel: cfg.channel_key,
            status: "failed",
            error: syncRes.error,
          });
        }
      } catch (err) {
        results.push({
          storeId: cfg.store_id,
          channel: cfg.channel_key,
          status: "failed",
          error: err instanceof Error ? err.message : "Unexpected execution error",
        });
      }
    }
  }

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    total_eligible: activeConfigs.length,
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
