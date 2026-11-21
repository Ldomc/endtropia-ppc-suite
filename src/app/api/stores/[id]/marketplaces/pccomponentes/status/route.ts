// Endtropia Hub — Mirakl Import Status Polling Route Handler
// Polls OF02 status and updates database summary with error metrics

import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { MiraklMmpClient } from "@/lib/marketplaces/mirakl/client";
import type { SyncSummary } from "@/lib/marketplaces/mirakl/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const insforge = await createInsForgeServerClient();
  const { data: config } = await insforge.database
    .from("store_marketplace_configs")
    .select("environment, shop_id, last_sync_status, last_sync_summary, last_sync_at")
    .eq("store_id", storeId)
    .eq("channel_key", "pccomponentes")
    .maybeSingle();

  if (!config) {
    return NextResponse.json({ status: "idle", summary: {} });
  }

  const currentSummary = (config.last_sync_summary as SyncSummary) || {};
  const importId = currentSummary.import_id;

  // If not running or no importId, return stored status directly
  if (config.last_sync_status !== "running" || !importId) {
    return NextResponse.json({
      status: config.last_sync_status,
      last_sync_at: config.last_sync_at,
      summary: currentSummary,
    });
  }

  // Fetch API key to query Mirakl OF02
  const admin = createInsForgeAdminClient();
  const { data: cred } = await admin.database
    .from("store_marketplace_credentials")
    .select("api_key")
    .eq("store_id", storeId)
    .eq("channel_key", "pccomponentes")
    .maybeSingle();

  if (!cred?.api_key) {
    return NextResponse.json({
      status: config.last_sync_status,
      summary: currentSummary,
    });
  }

  const client = new MiraklMmpClient({
    apiKey: cred.api_key.trim(),
    environment: config.environment ?? "test",
    shopId: config.shop_id,
  });

  try {
    const of02 = await client.getImportStatus(importId);

    let nextStatus = config.last_sync_status;
    if (of02.status === "COMPLETE") {
      nextStatus = of02.lines_in_success > 0 ? "success" : "failed";
    } else if (of02.status === "FAILED") {
      nextStatus = "failed";
    }

    const updatedSummary: SyncSummary = {
      ...currentSummary,
      status: of02.status,
      lines_read: of02.lines_read,
      lines_in_success: of02.lines_in_success,
      lines_in_error: of02.lines_in_error,
      error_report_available: of02.has_error_report,
    };

    if (nextStatus !== config.last_sync_status || of02.lines_read !== currentSummary.lines_read) {
      await insforge.database
        .from("store_marketplace_configs")
        .update({
          last_sync_status: nextStatus,
          last_sync_summary: updatedSummary,
          updated_at: new Date().toISOString(),
        })
        .eq("store_id", storeId)
        .eq("channel_key", "pccomponentes");
    }

    return NextResponse.json({
      status: nextStatus,
      last_sync_at: config.last_sync_at,
      summary: updatedSummary,
    });
  } catch (err) {
    console.error("[mirakl-status] OF02 poll error:", err);
    return NextResponse.json({
      status: config.last_sync_status,
      summary: currentSummary,
    });
  }
}
