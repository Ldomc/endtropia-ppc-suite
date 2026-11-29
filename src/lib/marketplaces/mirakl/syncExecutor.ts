// Endtropia Hub — Generic Mirakl Offer Sync Executor
// Shared orchestrator for any registered Mirakl channel (manual UI, OF02 polling, and cron jobs)

import type { createInsForgeAdminClient } from "@/lib/insforge/server";
import { getMiraklChannel, type MiraklChannelKey } from "../registry";
import { persistChannelSyncStates } from "../shared/channelStateStore";
import type { StoreCategoryNode } from "./categoryTree";
import { MiraklMmpClient } from "./client";
import { resolveMiraklEffectiveBaseUrl } from "./platformDiscovery";
import {
  buildMiraklOfferCsv,
  type ChannelOverrideItem,
  type ProductCatalogItem,
  type ProductCsvError,
} from "./csvBuilder";
import { marketplaceConfigSchema, type SyncStatus, type SyncSummary } from "./types";

type AdminClient = ReturnType<typeof createInsForgeAdminClient>;

export interface SyncExecutionResult {
  ok: boolean;
  import_id?: number;
  summary?: SyncSummary;
  error?: string;
  statusCode?: number;
}

async function fetchAllStoreProducts(admin: AdminClient, storeId: string): Promise<ProductCatalogItem[]> {
  const PAGE_SIZE = 1000;
  const all: ProductCatalogItem[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await admin.database
      .from("products")
      .select("id, woo_product_id, sku, ean, title, product_type, regular_price, sale_price, stock_quantity, stock_status, status, vat_type, attributes")
      .eq("store_id", storeId)
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`Error al cargar productos: ${error.message}`);
    const batch = (data as unknown as ProductCatalogItem[]) || [];
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return all;
}

async function persistProductSyncFeedback(
  admin: AdminClient,
  storeId: string,
  errorPrefix: string,
  exportedIds: string[],
  productErrors: ProductCsvError[]
) {
  for (let i = 0; i < exportedIds.length; i += 200) {
    await admin.database
      .from("products")
      .update({ sync_status: "synced", last_sync_error: null })
      .eq("store_id", storeId)
      .like("last_sync_error", `${errorPrefix}%`)
      .in("id", exportedIds.slice(i, i + 200));
  }

  const byReason = new Map<string, string[]>();
  for (const err of productErrors) {
    const ids = byReason.get(err.reason) || [];
    ids.push(err.productId);
    byReason.set(err.reason, ids);
  }
  for (const [reason, ids] of byReason.entries()) {
    for (let i = 0; i < ids.length; i += 200) {
      // ponytail: columna única last_sync_error; aislar errores por canal en product_channel_overrides (Isla 5B-4)
      await admin.database
        .from("products")
        .update({ sync_status: "error", last_sync_error: `${errorPrefix}${reason}` })
        .eq("store_id", storeId)
        .in("id", ids.slice(i, i + 200));
    }
  }
}

/** Polls Mirakl OF02 for a running import and persists updated state via admin client. */
export async function refreshMiraklImportStatus(params: {
  storeId: string;
  channelKey: MiraklChannelKey;
  admin: AdminClient;
}): Promise<{ status: SyncStatus; last_sync_at: string | null; summary: SyncSummary }> {
  const { storeId, channelKey, admin } = params;
  const { data: config } = await admin.database
    .from("store_marketplace_configs")
    .select("environment, shop_id, extra_settings, last_sync_status, last_sync_summary, last_sync_at")
    .eq("store_id", storeId)
    .eq("channel_key", channelKey)
    .maybeSingle();

  if (!config) return { status: "idle", last_sync_at: null, summary: {} };
  const currentSummary = (config.last_sync_summary as SyncSummary) || {};
  const status = (config.last_sync_status as SyncStatus) || "idle";
  const importId = currentSummary.import_id;
  if (status !== "running" || !importId) {
    return { status, last_sync_at: config.last_sync_at, summary: currentSummary };
  }

  const { data: cred } = await admin.database
    .from("store_marketplace_credentials")
    .select("api_key")
    .eq("store_id", storeId)
    .eq("channel_key", channelKey)
    .maybeSingle();

  if (!cred?.api_key) {
    return { status, last_sync_at: config.last_sync_at, summary: currentSummary };
  }

  try {
    const customUrl = (config.extra_settings as Record<string, unknown> | null)?.custom_api_url;
    const baseUrlOverride = resolveMiraklEffectiveBaseUrl(channelKey, config.environment ?? "test", customUrl);
    const client = new MiraklMmpClient({
      apiKey: cred.api_key.trim(),
      channelKey,
      environment: config.environment ?? "test",
      baseUrlOverride,
      shopId: config.shop_id,
    });
    const of02 = await client.getImportStatus(importId);
    let nextStatus: SyncStatus = status;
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

    if (nextStatus !== status || of02.lines_read !== currentSummary.lines_read) {
      await admin.database
        .from("store_marketplace_configs")
        .update({
          last_sync_status: nextStatus,
          last_sync_summary: updatedSummary,
          updated_at: new Date().toISOString(),
        })
        .eq("store_id", storeId)
        .eq("channel_key", channelKey);
    }

    return { status: nextStatus, last_sync_at: config.last_sync_at, summary: updatedSummary };
  } catch (err) {
    console.error(`[mirakl-status:${channelKey}] OF02 poll error:`, err);
    return { status, last_sync_at: config.last_sync_at, summary: currentSummary };
  }
}

export async function executeMiraklChannelSync(params: {
  storeId: string;
  channelKey: MiraklChannelKey;
  admin: AdminClient;
}): Promise<SyncExecutionResult> {
  const { storeId, channelKey, admin } = params;
  const channelDef = getMiraklChannel(channelKey);
  if (!channelDef) {
    return { ok: false, error: `Canal Mirakl no soportado: ${channelKey}`, statusCode: 404 };
  }

  const startTime = Date.now();
  const [storeRes, moduleRes, configRes, credRes] = await Promise.all([
    admin.database.from("stores").select("active").eq("id", storeId).maybeSingle(),
    admin.database.from("store_modules").select("module_key, enabled").eq("store_id", storeId).in("module_key", channelDef.moduleKeys),
    admin.database.from("store_marketplace_configs").select("*").eq("store_id", storeId).eq("channel_key", channelKey).maybeSingle(),
    admin.database.from("store_marketplace_credentials").select("api_key").eq("store_id", storeId).eq("channel_key", channelKey).maybeSingle(),
  ]);

  if (!storeRes.data?.active) {
    return { ok: false, error: "La tienda está inactiva.", statusCode: 403 };
  }
  const moduleRows = (moduleRes.data as Array<{ module_key: string; enabled: boolean }> | null) ?? [];
  if (!moduleRows.some((m) => m.enabled)) {
    return { ok: false, error: `El módulo ${channelDef.label} está desactivado para esta tienda. Actívalo en /admin.`, statusCode: 403 };
  }
  if (!credRes.data?.api_key || credRes.data.api_key.trim().length === 0) {
    return { ok: false, error: `Falta configurar la clave API de Mirakl para ${channelDef.label}.`, statusCode: 400 };
  }

  const config = marketplaceConfigSchema.parse({
    channel_key: channelKey,
    condition_mappings: channelDef.defaultConditionMappings,
    ean_priority: channelDef.defaultEanPriority,
    leadtime_to_ship: channelDef.defaultLeadtimeToShip,
    ...(configRes.data ?? {}),
  });
  let baseUrlOverride: string;
  try {
    baseUrlOverride = resolveMiraklEffectiveBaseUrl(channelKey, config.environment, config.extra_settings?.custom_api_url);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "URL base Mirakl inválida.", statusCode: 400 };
  }
  const apiKey = credRes.data.api_key.trim();
  const nowIso = new Date().toISOString();

  const [products, overridesRes, reservationsRes, categoriesRes] = await Promise.all([
    fetchAllStoreProducts(admin, storeId),
    admin.database
      .from("product_channel_overrides")
      .select("product_id, custom_price, safety_stock, publish_status")
      .eq("store_id", storeId)
      .eq("channel_key", channelKey),
    admin.database
      .from("stock_reservations")
      .select("product_id, quantity")
      .eq("store_id", storeId)
      .eq("status", "reserved")
      .gt("expires_at", nowIso),
    admin.database.rpc("get_store_categories", { p_store_id: storeId }),
  ]);

  if (overridesRes.error) return { ok: false, error: `Error al cargar overrides: ${overridesRes.error.message}`, statusCode: 500 };
  if (reservationsRes.error) return { ok: false, error: `Error al cargar reservas: ${reservationsRes.error.message}`, statusCode: 500 };

  const overridesMap: Record<string, ChannelOverrideItem> = {};
  for (const row of (overridesRes.data as unknown as ChannelOverrideItem[]) || []) {
    overridesMap[row.product_id] = row;
  }

  const reservationsMap: Record<string, number> = {};
  for (const r of (reservationsRes.data as Array<{ product_id: string; quantity: number }>) || []) {
    reservationsMap[r.product_id] = (reservationsMap[r.product_id] || 0) + Number(r.quantity || 0);
  }

  const storeCategories = (Array.isArray(categoriesRes.data) ? categoriesRes.data : []) as StoreCategoryNode[];

  const { csv, summary, rowCount, exportedProductIds, productErrors } = buildMiraklOfferCsv({
    products,
    overrides: overridesMap,
    activeReservations: reservationsMap,
    config,
    storeCategories,
    channelLabel: channelDef.label,
    csvProfile: channelDef.csvProfile,
    defaultStrikePriceType: channelDef.defaultStrikePriceType,
  });

  await Promise.all([
    persistChannelSyncStates({ admin, storeId, channelKey, exportedIds: exportedProductIds, productErrors }),
    persistProductSyncFeedback(admin, storeId, channelDef.errorPrefix, exportedProductIds, productErrors),
  ]);

  if (rowCount === 0) {
    return { ok: false, error: "No se generaron ofertas válidas (EAN, estado sin mapear o precio).", summary, statusCode: 400 };
  }

  const client = new MiraklMmpClient({
    apiKey,
    channelKey,
    environment: config.environment,
    baseUrlOverride,
    shopId: config.shop_id,
  });

  let importId: number;
  try {
    importId = (await client.uploadOffersCsv(csv, "NORMAL")).import_id;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error desconocido al comunicar con Mirakl";
    await admin.database
      .from("store_marketplace_configs")
      .update({
        last_sync_status: "failed",
        last_sync_summary: { ...summary, error: msg, duration_ms: Date.now() - startTime },
        updated_at: new Date().toISOString(),
      })
      .eq("store_id", storeId)
      .eq("channel_key", channelKey);
    return { ok: false, error: msg, statusCode: 502 };
  }

  const syncSummary: SyncSummary = { ...summary, import_id: importId, duration_ms: Date.now() - startTime };
  await admin.database
    .from("store_marketplace_configs")
    .update({
      last_sync_at: new Date().toISOString(),
      last_sync_status: "running",
      last_sync_summary: syncSummary,
      updated_at: new Date().toISOString(),
    })
    .eq("store_id", storeId)
    .eq("channel_key", channelKey);

  return { ok: true, import_id: importId, summary: syncSummary };
}
