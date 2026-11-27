// Endtropia Hub — Store Marketplace Orders Orchestrator (InsForge Server Binding)
// Fail-closed on store_modules.order_auto_accept and channel modules; uses atomic PostgreSQL reservations

import type { createInsForgeAdminClient } from "@/lib/insforge/server";
import { parseKuantoKustaExtraSettings } from "../kuantokusta/types";
import { resolveMiraklEffectiveBaseUrl } from "../mirakl/platformDiscovery";
import { getMiraklChannel, isMiraklChannelKey } from "../registry";
import { KuantoKustaOrderAdapter } from "./kuantoKustaAdapter";
import { MiraklOrderAdapter } from "./miraklAdapter";
import {
  processChannelOrdersCore,
  type ExistingMarketplaceOrderState,
  type PimProductMatch,
  type ReserveStockResult,
} from "./orderEngineCore";
import type {
  ChannelOrdersRunResult,
  MarketplaceOrderAdapter,
  NormalizedOrderLine,
  StoreOrdersRunResult,
} from "./types";
import {
  getChannelOrderRule,
  parseOrderAutoAcceptSettings,
} from "./settings";
import {
  injectOrderIntoWooCommerce,
  sendOptionalStoreTelegramAlert,
} from "./wooOrderInjector";

type AdminClient = ReturnType<typeof createInsForgeAdminClient>;

interface StoreProductIndex {
  bySkuLower: Map<string, PimProductMatch>;
  byWooId: Map<number, PimProductMatch>;
}

async function loadStoreProductIndex(admin: AdminClient, storeId: string): Promise<StoreProductIndex> {
  const PAGE_SIZE = 1000;
  const bySkuLower = new Map<string, PimProductMatch>();
  const byWooId = new Map<number, PimProductMatch>();

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await admin.database
      .from("products")
      .select("id, woo_product_id, sku, title, product_type")
      .eq("store_id", storeId)
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw new Error(`Error al cargar productos del PIM: ${error.message}`);
    const rows = (data as unknown as PimProductMatch[]) || [];
    for (const p of rows) {
      if (p.product_type === "variable") continue;
      byWooId.set(Number(p.woo_product_id), p);
      if (p.sku && p.sku.trim()) {
        const key = p.sku.trim().toLowerCase();
        if (!bySkuLower.has(key)) bySkuLower.set(key, p);
      }
    }
    if (rows.length < PAGE_SIZE) break;
  }

  return { bySkuLower, byWooId };
}

function resolveLineProduct(index: StoreProductIndex, line: NormalizedOrderLine): PimProductMatch | null {
  if (line.wooProductIdHint != null) {
    const byId = index.byWooId.get(line.wooProductIdHint);
    if (byId) return byId;
  }
  const cleanSku = line.sku.trim().toLowerCase();
  if (cleanSku) {
    const bySku = index.bySkuLower.get(cleanSku);
    if (bySku) return bySku;
  }
  return null;
}

async function checkSafetyBuffer(
  admin: AdminClient,
  storeId: string,
  items: Array<{ product_id: string; quantity: number }>,
  buffer: number
): Promise<ReserveStockResult | null> {
  if (buffer <= 0) return null;
  // ponytail: pre-check de safety_stock_buffer antes del bloqueo FOR UPDATE; pasar a parámetro RPC si se exige alta concurrencia con buffer > 0
  const productIds = Array.from(new Set(items.map((i) => i.product_id)));
  const nowIso = new Date().toISOString();
  const [prodRes, resvRes] = await Promise.all([
    admin.database.from("products").select("id, sku, title, stock_quantity").eq("store_id", storeId).in("id", productIds),
    admin.database.from("stock_reservations").select("product_id, quantity").eq("store_id", storeId).eq("status", "reserved").gt("expires_at", nowIso).in("product_id", productIds),
  ]);
  const reservedMap = new Map<string, number>();
  for (const r of (resvRes.data as Array<{ product_id: string; quantity: number }> | null) ?? []) {
    reservedMap.set(r.product_id, (reservedMap.get(r.product_id) ?? 0) + Number(r.quantity || 0));
  }
  const reqMap = new Map<string, number>();
  for (const it of items) reqMap.set(it.product_id, (reqMap.get(it.product_id) ?? 0) + it.quantity);
  const shortages = [];
  for (const p of (prodRes.data as Array<{ id: string; sku: string | null; title: string; stock_quantity: number }> | null) ?? []) {
    const req = reqMap.get(p.id) ?? 0;
    const avail = Math.max(0, Number(p.stock_quantity || 0) - (reservedMap.get(p.id) ?? 0));
    if (avail - buffer < req) {
      shortages.push({ product_id: p.id, sku: p.sku ?? "", title: p.title, requested: req, available: avail, reason: `safety_buffer_${buffer}` });
    }
  }
  return shortages.length > 0 ? { ok: false, error: "safety_stock_buffer", shortages } : null;
}

export async function processStoreMarketplaceOrders(params: {
  storeId: string;
  admin: AdminClient;
  channelFilter?: string;
}): Promise<StoreOrdersRunResult> {
  const { storeId, admin, channelFilter } = params;

  const [storeRes, modulesRes, integrationRes, configsRes, credsRes] = await Promise.all([
    admin.database.from("stores").select("id, name, active").eq("id", storeId).maybeSingle(),
    admin.database.from("store_modules").select("module_key, enabled, settings").eq("store_id", storeId),
    admin.database
      .from("store_integrations")
      .select("woo_base_url, woo_feed_secret, telegram_bot_token, telegram_chat_id")
      .eq("store_id", storeId)
      .maybeSingle(),
    admin.database
      .from("store_marketplace_configs")
      .select("channel_key, enabled, environment, shop_id, extra_settings")
      .eq("store_id", storeId)
      .eq("enabled", true),
    admin.database
      .from("store_marketplace_credentials")
      .select("channel_key, api_key, secondary_api_key")
      .eq("store_id", storeId),
  ]);

  if (!storeRes.data?.active) {
    return { ok: false, storeId, moduleEnabled: false, channels: [], error: "La tienda está inactiva." };
  }

  const enabledModules = new Set<string>();
  let rawOrderSettings: unknown = null;
  for (const m of (modulesRes.data as Array<{
    module_key: string;
    enabled: boolean;
    settings?: unknown;
  }> | null) ?? []) {
    if (m.enabled) enabledModules.add(m.module_key);
    if (m.module_key === "order_auto_accept") rawOrderSettings = m.settings;
  }

  if (!enabledModules.has("order_auto_accept")) {
    return {
      ok: false,
      storeId,
      moduleEnabled: false,
      channels: [],
      error: "El módulo order_auto_accept está desactivado para esta tienda. Actívalo en /admin.",
    };
  }

  const orderSettings = parseOrderAutoAcceptSettings(rawOrderSettings);

  const integration = integrationRes.data as {
    woo_base_url: string | null;
    woo_feed_secret: string | null;
    telegram_bot_token: string | null;
    telegram_chat_id: string | null;
  } | null;

  const credsByKey = new Map<string, { api_key: string; secondary_api_key: string | null }>();
  for (const c of (credsRes.data as Array<{
    channel_key: string;
    api_key: string;
    secondary_api_key: string | null;
  }> | null) ?? []) {
    credsByKey.set(c.channel_key, c);
  }

  const adapters: MarketplaceOrderAdapter[] = [];
  for (const cfg of (configsRes.data as Array<{
    channel_key: string;
    environment: "test" | "prod" | null;
    shop_id: string | null;
    extra_settings: Record<string, unknown> | null;
  }> | null) ?? []) {
    if (channelFilter && cfg.channel_key !== channelFilter) continue;

    if (isMiraklChannelKey(cfg.channel_key)) {
      const def = getMiraklChannel(cfg.channel_key);
      const cred = credsByKey.get(cfg.channel_key);
      if (!def || !cred?.api_key?.trim() || !def.moduleKeys.some((k) => enabledModules.has(k))) continue;
      let baseUrlOverride: string;
      try {
        baseUrlOverride = resolveMiraklEffectiveBaseUrl(def.key, cfg.environment ?? "test", cfg.extra_settings?.custom_api_url);
      } catch { continue; }
      adapters.push(
        new MiraklOrderAdapter({
          apiKey: cred.api_key.trim(), channelKey: def.key, channelLabel: def.label,
          environment: cfg.environment ?? "test", baseUrlOverride, shopId: cfg.shop_id,
        })
      );
    } else if (cfg.channel_key === "kuantokusta") {
      if (!enabledModules.has("marketplace_kuantokusta")) continue;
      const kmsKey = credsByKey.get("kuantokusta")?.secondary_api_key?.trim();
      if (!kmsKey) continue;
      const extra = parseKuantoKustaExtraSettings(cfg.extra_settings);
      adapters.push(new KuantoKustaOrderAdapter({ kmsApiKey: kmsKey, idSuffix: extra.id_suffix }));
    }
  }

  if (adapters.length === 0) {
    return { ok: true, storeId, moduleEnabled: true, channels: [] };
  }

  const productIndex = await loadStoreProductIndex(admin, storeId);
  const channelResults: ChannelOrdersRunResult[] = [];

  for (const adapter of adapters) {
    const chKey = adapter.channelKey;
    const chRule = getChannelOrderRule(orderSettings, chKey);
    if (!chRule.auto_accept && !chRule.inject_woo) continue;
    const chResult = await processChannelOrdersCore(
      adapter,
      {
        storeName: String(storeRes.data.name || "Tienda"),
        findProductForLine: (line) => resolveLineProduct(productIndex, line),
        getExistingOrders: async (externalOrderIds) => {
          const map = new Map<string, ExistingMarketplaceOrderState>();
          if (externalOrderIds.length === 0) return map;
          const { data } = await admin.database
            .from("marketplace_orders")
            .select("external_order_id, sync_status, woo_order_id, accepted_at, alert_sent_at")
            .eq("store_id", storeId)
            .eq("channel_key", chKey)
            .in("external_order_id", externalOrderIds);
          for (const row of (data as unknown as ExistingMarketplaceOrderState[]) ?? []) {
            map.set(row.external_order_id, row);
          }
          return map;
        },
        upsertOrderState: async (row) => {
          const { error } = await admin.database.from("marketplace_orders").upsert(
            {
              store_id: storeId,
              channel_key: chKey,
              ...row,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "store_id,channel_key,external_order_id" }
          );
          if (error) throw new Error(`Error guardando marketplace_orders: ${error.message}`);
        },
        reserveStock: async (orderReference, items) => {
          const bufferFail = await checkSafetyBuffer(admin, storeId, items, orderSettings.safety_stock_buffer);
          if (bufferFail) return bufferFail;
          const { data, error } = await admin.database.rpc("reserve_stock_for_marketplace_order", {
            p_store_id: storeId, p_channel_key: chKey, p_order_reference: orderReference,
            p_items: items, p_ttl_minutes: orderSettings.reservation_ttl_minutes,
          });
          if (error) return { ok: false, error: `RPC reserve_stock falló: ${error.message}` };
          return (data as unknown as ReserveStockResult) ?? { ok: false, error: "Respuesta RPC vacía" };
        },
        releaseReservations: async (orderReference) => {
          await admin.database.from("stock_reservations").update({ status: "released" }).eq("store_id", storeId).eq("channel_key", chKey).eq("order_reference", orderReference).eq("status", "reserved");
        },
        commitReservations: async (orderReference, updatedStocks) => {
          const { error } = await admin.database.rpc("commit_marketplace_order_reservations", {
            p_store_id: storeId, p_channel_key: chKey, p_order_reference: orderReference,
            p_updated_stocks: updatedStocks && updatedStocks.length > 0 ? updatedStocks : null,
          });
          if (error) {
            console.error(`[orders:${chKey}] commit_marketplace_order_reservations fallback:`, error.message);
            await admin.database.from("stock_reservations").update({ status: "committed" }).eq("store_id", storeId).eq("channel_key", chKey).eq("order_reference", orderReference).eq("status", "reserved");
          }
        },
        injectWooOrder: async (payload) => {
          if (!integration?.woo_base_url || !integration.woo_feed_secret) {
            throw new Error("Falta configurar woo_base_url o woo_feed_secret en Ajustes de tienda.");
          }
          return injectOrderIntoWooCommerce({ wooBaseUrl: integration.woo_base_url, wooFeedSecret: integration.woo_feed_secret, payload });
        },
        sendTelegramAlert: async (htmlText) =>
          sendOptionalStoreTelegramAlert({ storeBotToken: integration?.telegram_bot_token, chatId: integration?.telegram_chat_id, htmlText }),
      },
      {
        autoAccept: chRule.auto_accept,
        injectWoo: chRule.inject_woo,
        wooInitialStatus: orderSettings.woo_initial_status,
        lookbackHours: orderSettings.lookback_hours,
      }
    );

    channelResults.push(chResult);
  }

  return { ok: true, storeId, moduleEnabled: true, channels: channelResults };
}
