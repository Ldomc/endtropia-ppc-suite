// Endtropia Hub — Mirakl Offer Sync Executor
// Shared orchestrator for manual triggers (UI) and automated cron jobs (n8n / Vercel Cron)

import type { createInsForgeAdminClient } from "@/lib/insforge/server";
import { MiraklMmpClient } from "./client";
import {
  buildMiraklOfferCsv,
  type ChannelOverrideItem,
  type ProductCatalogItem,
} from "./csvBuilder";
import { marketplaceConfigSchema, type SyncSummary } from "./types";

export interface SyncExecutionResult {
  ok: boolean;
  import_id?: number;
  summary?: SyncSummary;
  error?: string;
  statusCode?: number;
}

export async function executePcComponentesSync(params: {
  storeId: string;
  admin: ReturnType<typeof createInsForgeAdminClient>;
}): Promise<SyncExecutionResult> {
  const { storeId, admin } = params;
  const startTime = Date.now();

  // 1. Fetch config and API key
  const [configRes, credRes] = await Promise.all([
    admin.database
      .from("store_marketplace_configs")
      .select("*")
      .eq("store_id", storeId)
      .eq("channel_key", "pccomponentes")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", storeId)
      .eq("channel_key", "pccomponentes")
      .maybeSingle(),
  ]);

  if (!credRes.data?.api_key || credRes.data.api_key.trim().length === 0) {
    return {
      ok: false,
      error: "Falta configurar la clave API de Mirakl para PcComponentes en Ajustes.",
      statusCode: 400,
    };
  }

  const config = marketplaceConfigSchema.parse(configRes.data ?? {});
  const apiKey = credRes.data.api_key.trim();

  // 2. Fetch products, channel overrides, and active reservations
  const nowIso = new Date().toISOString();
  const [productsRes, overridesRes, reservationsRes] = await Promise.all([
    admin.database
      .from("products")
      .select(
        "id, woo_product_id, sku, ean, title, product_type, regular_price, sale_price, stock_quantity, stock_status, status, attributes"
      )
      .eq("store_id", storeId)
      .limit(5000),
    admin.database
      .from("product_channel_overrides")
      .select("product_id, custom_sku, custom_price, safety_stock, status")
      .eq("channel_key", "pccomponentes"),
    admin.database
      .from("stock_reservations")
      .select("product_id, quantity")
      .eq("status", "reserved")
      .gt("expires_at", nowIso),
  ]);

  if (productsRes.error) {
    return {
      ok: false,
      error: "No se pudieron cargar los productos de la tienda.",
      statusCode: 500,
    };
  }

  const products = (productsRes.data as unknown as ProductCatalogItem[]) || [];

  const overridesMap: Record<string, ChannelOverrideItem> = {};
  if (overridesRes.data) {
    for (const row of overridesRes.data as unknown as ChannelOverrideItem[]) {
      overridesMap[row.product_id] = row;
    }
  }

  const reservationsMap: Record<string, number> = {};
  if (reservationsRes.data) {
    for (const r of reservationsRes.data as Array<{ product_id: string; quantity: number }>) {
      reservationsMap[r.product_id] = (reservationsMap[r.product_id] || 0) + Number(r.quantity || 0);
    }
  }

  // 3. Build Mirakl Offer CSV with category margins and inventory safety
  const { csv, summary, rowCount } = buildMiraklOfferCsv({
    products,
    overrides: overridesMap,
    activeReservations: reservationsMap,
    config,
  });

  if (rowCount === 0) {
    return {
      ok: false,
      error:
        "No se generaron ofertas válidas. Comprueba que los productos tengan EAN válido o desactiva la validación estricta de EAN.",
      summary,
      statusCode: 400,
    };
  }

  // 4. Upload to Mirakl MMP OF01
  const client = new MiraklMmpClient({
    apiKey,
    environment: config.environment,
    shopId: config.shop_id,
  });

  let importId: number;
  try {
    const uploadRes = await client.uploadOffersCsv(csv, "NORMAL");
    importId = uploadRes.import_id;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error desconocido al comunicar con Mirakl";
    await admin.database
      .from("store_marketplace_configs")
      .update({
        last_sync_status: "failed",
        last_sync_summary: { error: msg, duration_ms: Date.now() - startTime },
        updated_at: new Date().toISOString(),
      })
      .eq("store_id", storeId)
      .eq("channel_key", "pccomponentes");

    return {
      ok: false,
      error: msg,
      statusCode: 502,
    };
  }

  // 5. Update sync state in database
  const durationMs = Date.now() - startTime;
  const syncSummary: SyncSummary = {
    ...summary,
    import_id: importId,
    duration_ms: durationMs,
  };

  await admin.database
    .from("store_marketplace_configs")
    .update({
      last_sync_at: new Date().toISOString(),
      last_sync_status: "running",
      last_sync_summary: syncSummary,
      updated_at: new Date().toISOString(),
    })
    .eq("store_id", storeId)
    .eq("channel_key", "pccomponentes");

  return {
    ok: true,
    import_id: importId,
    summary: syncSummary,
  };
}
