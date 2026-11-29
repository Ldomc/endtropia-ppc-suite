// Endtropia Hub — BackMarket Sync Executor & Task Polling Orchestrator
// Fail-closed on store_modules.marketplace_backmarket; secrets isolated via admin client

import type { createInsForgeAdminClient } from "@/lib/insforge/server";
import type { StoreCategoryNode } from "../shared/categoryTree";
import { persistChannelSyncStates } from "../shared/channelStateStore";
import { BackMarketClient } from "./client";
import {
  buildBackMarketMarketCsvs,
  type BackMarketOverrideItem,
  type BackMarketProductError,
  type BackMarketProductItem,
} from "./csvBuilder";
import {
  backMarketConfigSchema,
  type BackMarketSyncSummary,
  type BackMarketTaskResult,
} from "./types";

type AdminClient = ReturnType<typeof createInsForgeAdminClient>;

async function fetchStoreProducts(admin: AdminClient, storeId: string): Promise<BackMarketProductItem[]> {
  const PAGE_SIZE = 1000;
  const all: BackMarketProductItem[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await admin.database
      .from("products")
      .select("id, woo_product_id, sku, ean, title, description, short_description, brand, image_url, product_type, regular_price, sale_price, stock_quantity, stock_status, status, attributes")
      .eq("store_id", storeId)
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`Error al cargar productos: ${error.message}`);
    const batch = (data as unknown as BackMarketProductItem[]) || [];
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return all;
}

async function persistBackMarketProductErrors(
  admin: AdminClient,
  storeId: string,
  exportedIds: string[],
  productErrors: BackMarketProductError[]
) {
  const prefix = "[BackMarket] ";
  for (let i = 0; i < exportedIds.length; i += 200) {
    await admin.database
      .from("products")
      .update({ sync_status: "synced", last_sync_error: null })
      .eq("store_id", storeId)
      .like("last_sync_error", `${prefix}%`)
      .in("id", exportedIds.slice(i, i + 200));
  }
  const byReason = new Map<string, string[]>();
  for (const err of productErrors) {
    const arr = byReason.get(err.reason) || [];
    arr.push(err.productId);
    byReason.set(err.reason, arr);
  }
  for (const [reason, ids] of byReason.entries()) {
    for (let i = 0; i < ids.length; i += 200) {
      await admin.database
        .from("products")
        .update({ sync_status: "error", last_sync_error: `${prefix}${reason}` })
        .eq("store_id", storeId)
        .in("id", ids.slice(i, i + 200));
    }
  }
}

export async function executeBackMarketSync(params: {
  storeId: string;
  admin: AdminClient;
}): Promise<{ ok: boolean; summary?: BackMarketSyncSummary; error?: string; statusCode?: number }> {
  const { storeId, admin } = params;
  const startedAt = Date.now();

  const [storeRes, modRes, cfgRes, credRes] = await Promise.all([
    admin.database.from("stores").select("active").eq("id", storeId).maybeSingle(),
    admin.database.from("store_modules").select("enabled").eq("store_id", storeId).eq("module_key", "marketplace_backmarket").maybeSingle(),
    admin.database.from("store_marketplace_configs").select("*").eq("store_id", storeId).eq("channel_key", "backmarket").maybeSingle(),
    admin.database.from("store_marketplace_credentials").select("api_key").eq("store_id", storeId).eq("channel_key", "backmarket").maybeSingle(),
  ]);

  if (!storeRes.data?.active) return { ok: false, error: "La tienda está inactiva.", statusCode: 403 };
  if (!modRes.data?.enabled) {
    return { ok: false, error: "El módulo BackMarket está desactivado para esta tienda. Actívalo en /admin.", statusCode: 403 };
  }
  if (!credRes.data?.api_key?.trim()) {
    return { ok: false, error: "Falta configurar el token Basic de BackMarket.", statusCode: 400 };
  }

  const config = backMarketConfigSchema.parse(cfgRes.data ?? {});
  const nowIso = new Date().toISOString();
  const [products, ovRes, rsvRes, catRes] = await Promise.all([
    fetchStoreProducts(admin, storeId),
    admin.database.from("product_channel_overrides").select("product_id, custom_title, custom_price, safety_stock, publish_status").eq("store_id", storeId).eq("channel_key", "backmarket"),
    admin.database.from("stock_reservations").select("product_id, quantity").eq("store_id", storeId).eq("status", "reserved").gt("expires_at", nowIso),
    admin.database.rpc("get_store_categories", { p_store_id: storeId }),
  ]);

  const overrides: Record<string, BackMarketOverrideItem> = {};
  for (const row of (ovRes.data as unknown as BackMarketOverrideItem[]) ?? []) overrides[row.product_id] = row;
  const reservations: Record<string, number> = {};
  for (const r of (rsvRes.data as Array<{ product_id: string; quantity: number }>) ?? []) {
    reservations[r.product_id] = (reservations[r.product_id] ?? 0) + Number(r.quantity || 0);
  }
  const storeCategories = (Array.isArray(catRes.data) ? catRes.data : []) as StoreCategoryNode[];

  const { csvByMarket, summary, exportedProductIds, productErrors } = buildBackMarketMarketCsvs({
    products, config, overrides, activeReservations: reservations, storeCategories,
  });
  await Promise.all([
    persistChannelSyncStates({ admin, storeId, channelKey: "backmarket", exportedIds: exportedProductIds, productErrors }),
    persistBackMarketProductErrors(admin, storeId, exportedProductIds, productErrors),
  ]);

  if (!summary.exported_offers) {
    return { ok: false, error: "No hay ofertas válidas para BackMarket (revisa EAN, estado y categoría).", summary, statusCode: 400 };
  }

  const client = new BackMarketClient({
    apiKey: credRes.data.api_key.trim(),
    userAgent: config.extra_settings.user_agent,
  });

  const marketTasks: Record<string, BackMarketTaskResult> = {};
  let failedCount = 0;
  for (const [marketCode, payload] of Object.entries(csvByMarket)) {
    try {
      const { taskId } = await client.uploadListingsCsv(marketCode, payload.csv);
      marketTasks[marketCode] = { task_id: taskId, status: "PENDING", rows: payload.rowCount };
    } catch (err) {
      failedCount += 1;
      marketTasks[marketCode] = {
        task_id: "",
        status: "FAILED",
        rows: payload.rowCount,
        error: err instanceof Error ? err.message : "Error desconocido",
      };
    }
  }

  const totalMarkets = Object.keys(marketTasks).length;
  const finalStatus = failedCount === totalMarkets ? "failed" : "running";
  const nextSummary: BackMarketSyncSummary = {
    ...summary,
    market_tasks: marketTasks,
    duration_ms: Date.now() - startedAt,
    ...(failedCount === totalMarkets ? { error: "Todos los mercados fallaron al enviar /ws/listings." } : {}),
  };

  await admin.database.from("store_marketplace_configs").update({
    last_sync_at: new Date().toISOString(),
    last_sync_status: finalStatus,
    last_sync_summary: nextSummary,
    updated_at: new Date().toISOString(),
  }).eq("store_id", storeId).eq("channel_key", "backmarket");

  if (finalStatus === "failed") {
    return { ok: false, error: nextSummary.error, summary: nextSummary, statusCode: 502 };
  }
  return { ok: true, summary: nextSummary };
}

export async function refreshBackMarketTaskStatus(params: {
  storeId: string;
  admin: AdminClient;
}): Promise<{ status: "idle" | "running" | "success" | "failed"; last_sync_at: string | null; summary: BackMarketSyncSummary }> {
  const { storeId, admin } = params;
  const { data: cfg } = await admin.database
    .from("store_marketplace_configs")
    .select("extra_settings, last_sync_status, last_sync_summary, last_sync_at")
    .eq("store_id", storeId)
    .eq("channel_key", "backmarket")
    .maybeSingle();

  if (!cfg) return { status: "idle", last_sync_at: null, summary: {} };
  const status = (cfg.last_sync_status as "idle" | "running" | "success" | "failed") || "idle";
  const summary = (cfg.last_sync_summary as BackMarketSyncSummary) || {};
  const tasks = summary.market_tasks;
  if (status !== "running" || !tasks || Object.keys(tasks).length === 0) {
    return { status, last_sync_at: cfg.last_sync_at, summary };
  }

  const { data: cred } = await admin.database
    .from("store_marketplace_credentials")
    .select("api_key")
    .eq("store_id", storeId)
    .eq("channel_key", "backmarket")
    .maybeSingle();
  if (!cred?.api_key) return { status, last_sync_at: cfg.last_sync_at, summary };

  const userAgent = String((cfg.extra_settings as Record<string, unknown> | null)?.user_agent ?? "");
  const client = new BackMarketClient({ apiKey: cred.api_key.trim(), userAgent });
  const updatedTasks: Record<string, BackMarketTaskResult> = { ...tasks };

  for (const [marketCode, t] of Object.entries(tasks)) {
    if (!t.task_id || ["COMPLETED", "COMPLETE", "SUCCESS", "DONE", "FAILED", "ERROR"].includes(t.status)) continue;
    try {
      const res = await client.getTaskStatus(t.task_id, marketCode);
      updatedTasks[marketCode] = { ...t, status: res.status };
    } catch {
      // keep pending status on transient poll failure
    }
  }

  const allValues = Object.values(updatedTasks);
  const stillPending = allValues.some((t) => !["COMPLETED", "COMPLETE", "SUCCESS", "DONE", "FAILED", "ERROR"].includes(t.status));
  const anySuccess = allValues.some((t) => ["COMPLETED", "COMPLETE", "SUCCESS", "DONE"].includes(t.status));
  const nextStatus = stillPending ? "running" : anySuccess ? "success" : "failed";
  const nextSummary: BackMarketSyncSummary = { ...summary, market_tasks: updatedTasks };

  await admin.database.from("store_marketplace_configs").update({
    last_sync_status: nextStatus,
    last_sync_summary: nextSummary,
    updated_at: new Date().toISOString(),
  }).eq("store_id", storeId).eq("channel_key", "backmarket");

  return { status: nextStatus, last_sync_at: cfg.last_sync_at, summary: nextSummary };
}
