// Endtropia Hub — Store Marketplace Orders API (/api/stores/[id]/marketplaces/orders)
// GET: orders inbox, active reservations, channel readiness, settings & Telegram/Woo status
// POST: triggers manual multi-channel (or single-channel) order check & auto-accept run
// PATCH: mark_resolved | retry_order | release_reservation (owner/admin + CSRF)

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { CHANNEL_CATALOG } from "@/lib/marketplaces/channelCatalog";
import { getMiraklChannel, isMiraklChannelKey } from "@/lib/marketplaces/registry";
import { processStoreMarketplaceOrders } from "@/lib/marketplaces/orders/orderEngine";
import { parseOrderAutoAcceptSettings } from "@/lib/marketplaces/orders/settings";
import type { MarketplaceOrderRecord } from "@/lib/marketplaces/orders/types";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const triggerBodySchema = z.object({
  channel_key: z.string().trim().min(1).max(64).optional(),
});

const patchBodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("mark_resolved"), id: z.string().uuid() }),
  z.object({ action: z.literal("retry_order"), id: z.string().uuid() }),
  z.object({ action: z.literal("release_reservation"), reservation_id: z.string().uuid() }),
]);

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const insforge = await createInsForgeServerClient();
  const admin = createInsForgeAdminClient();
  const nowIso = new Date().toISOString();

  const [modulesRes, configsRes, credsRes, integRes, ordersRes, reservationsRes] = await Promise.all([
    insforge.database.from("store_modules").select("module_key, enabled, settings").eq("store_id", storeId),
    insforge.database.from("store_marketplace_configs").select("channel_key, enabled").eq("store_id", storeId),
    admin.database.from("store_marketplace_credentials").select("channel_key, api_key, secondary_api_key").eq("store_id", storeId),
    admin.database.from("store_integrations").select("woo_base_url, woo_feed_secret, telegram_chat_id, telegram_bot_token").eq("store_id", storeId).maybeSingle(),
    insforge.database.from("marketplace_orders").select("*").eq("store_id", storeId).order("updated_at", { ascending: false }).limit(100),
    insforge.database.from("stock_reservations").select("id, product_id, channel_key, quantity, order_reference, expires_at, created_at").eq("store_id", storeId).eq("status", "reserved").gt("expires_at", nowIso).order("expires_at", { ascending: true }),
  ]);

  if (ordersRes.error) {
    console.error("[marketplace-orders] GET error:", ordersRes.error.message);
    return NextResponse.json({ error: "Error al cargar pedidos de marketplaces." }, { status: 500 });
  }

  const enabledModules = new Set<string>();
  let rawSettings: unknown = null;
  for (const m of (modulesRes.data as Array<{ module_key: string; enabled: boolean; settings?: unknown }> | null) ?? []) {
    if (m.enabled) enabledModules.add(m.module_key);
    if (m.module_key === "order_auto_accept") rawSettings = m.settings;
  }

  const enabledConfigs = new Map<string, boolean>();
  for (const c of (configsRes.data as Array<{ channel_key: string; enabled: boolean }> | null) ?? []) {
    enabledConfigs.set(c.channel_key, Boolean(c.enabled));
  }

  const credsMap = new Map<string, { api_key?: string | null; secondary_api_key?: string | null }>();
  for (const c of (credsRes.data as Array<{ channel_key: string; api_key?: string | null; secondary_api_key?: string | null }> | null) ?? []) {
    credsMap.set(c.channel_key, c);
  }

  // Dynamically project ONLY order-capable channels that THIS store actually has active
  const channelReadiness = CHANNEL_CATALOG.filter(
    (ch) => ch.implementedInHub && (ch.family === "mirakl" || ch.key === "kuantokusta" || ch.key === "backmarket")
  )
    .map((ch) => {
      const cred = credsMap.get(ch.key);
      let modEnabled = false;
      let hasCreds = false;
      let familyLabel = "Mirakl OR11/OR21";
      if (isMiraklChannelKey(ch.key)) {
        const def = getMiraklChannel(ch.key);
        modEnabled = Boolean(def?.moduleKeys.some((k) => enabledModules.has(k)));
        hasCreds = Boolean(cred?.api_key && cred.api_key.trim().length > 0);
      } else if (ch.key === "kuantokusta") {
        familyLabel = "KuantoKusta KMS";
        modEnabled = enabledModules.has("marketplace_kuantokusta");
        hasCreds = Boolean(cred?.secondary_api_key && cred.secondary_api_key.trim().length > 0);
      } else if (ch.key === "backmarket") {
        familyLabel = "BackMarket API";
        modEnabled = enabledModules.has("marketplace_backmarket");
        hasCreds = Boolean(cred?.api_key && cred.api_key.trim().length > 0);
      }
      return {
        key: ch.key,
        label: ch.name,
        family: familyLabel,
        moduleEnabled: modEnabled,
        channelEnabled: enabledConfigs.get(ch.key) ?? false,
        hasOrderCredentials: hasCreds,
      };
    })
    .filter((ch) => ch.moduleEnabled);

  const rawReservations = (reservationsRes.data as Array<{
    id: string;
    product_id: string;
    channel_key: string;
    quantity: number;
    order_reference: string | null;
    expires_at: string;
    created_at: string;
  }> | null) ?? [];

  const productMetaMap = new Map<string, { sku: string | null; title: string }>();
  const productIds = Array.from(new Set(rawReservations.map((r) => r.product_id)));
  if (productIds.length > 0) {
    const { data: prodRows } = await insforge.database
      .from("products")
      .select("id, sku, title")
      .eq("store_id", storeId)
      .in("id", productIds);
    for (const p of (prodRows as Array<{ id: string; sku: string | null; title: string }> | null) ?? []) {
      productMetaMap.set(p.id, { sku: p.sku, title: p.title });
    }
  }

  const activeReservations = rawReservations.map((r) => {
    const prod = productMetaMap.get(r.product_id);
    return { ...r, sku: prod?.sku ?? null, product_title: prod?.title ?? "Producto PIM" };
  });

  const orders = (ordersRes.data as unknown as MarketplaceOrderRecord[]) ?? [];
  const integ = integRes.data as {
    woo_base_url: string | null;
    woo_feed_secret: string | null;
    telegram_chat_id: string | null;
    telegram_bot_token: string | null;
  } | null;

  return NextResponse.json(
    {
      module_enabled: enabledModules.has("order_auto_accept"),
      can_manage: auth.role === "owner" || auth.role === "admin",
      settings: parseOrderAutoAcceptSettings(rawSettings),
      channel_readiness: channelReadiness,
      woo_base_url: integ?.woo_base_url ?? null,
      woo_connected: Boolean(integ?.woo_base_url && integ?.woo_feed_secret),
      telegram_configured: Boolean(
        integ?.telegram_chat_id && (integ?.telegram_bot_token || process.env.TELEGRAM_BOT_TOKEN)
      ),
      active_reservations_qty: activeReservations.reduce((s, r) => s + Number(r.quantity || 0), 0),
      active_reservations: activeReservations,
      insufficient_stock_count: orders.filter((o) => o.sync_status === "insufficient_stock").length,
      orders,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: csrf.status });

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const parsed = triggerBodySchema.safeParse((await request.json().catch(() => ({}))) ?? {});
  if (!parsed.success) return NextResponse.json({ error: "Parámetros inválidos." }, { status: 400 });

  const admin = createInsForgeAdminClient();
  const result = await processStoreMarketplaceOrders({
    storeId,
    admin,
    channelFilter: parsed.data.channel_key,
  });

  if (!result.ok && !result.moduleEnabled) {
    return NextResponse.json({ error: result.error, result }, { status: 403 });
  }
  return NextResponse.json({ ok: result.ok, result }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: csrf.status });

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const parsed = patchBodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });

  const admin = createInsForgeAdminClient();

  if (parsed.data.action === "release_reservation") {
    const { error } = await admin.database
      .from("stock_reservations")
      .update({ status: "released" })
      .eq("store_id", storeId)
      .eq("id", parsed.data.reservation_id)
      .eq("status", "reserved");
    if (error) return NextResponse.json({ error: "No se pudo liberar la reserva." }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === "retry_order") {
    const { data: target } = await admin.database
      .from("marketplace_orders")
      .select("id, channel_key")
      .eq("store_id", storeId)
      .eq("id", parsed.data.id)
      .maybeSingle();
    if (!target) return NextResponse.json({ error: "Pedido no encontrado." }, { status: 404 });

    await admin.database
      .from("marketplace_orders")
      .update({ alert_sent_at: null, last_error: null, updated_at: new Date().toISOString() })
      .eq("store_id", storeId)
      .eq("id", target.id);

    const result = await processStoreMarketplaceOrders({
      storeId,
      admin,
      channelFilter: target.channel_key,
    });
    return NextResponse.json({ ok: result.ok, result }, { headers: { "Cache-Control": "no-store" } });
  }

  const insforge = await createInsForgeServerClient();
  const { data, error } = await insforge.database
    .from("marketplace_orders")
    .update({ sync_status: "manual_resolved", updated_at: new Date().toISOString() })
    .eq("store_id", storeId)
    .eq("id", parsed.data.id)
    .select("id, sync_status, channel_key, external_order_id")
    .maybeSingle();

  if (error || !data) return NextResponse.json({ error: "No se pudo actualizar el pedido." }, { status: 404 });

  // Release any active reservation held by this manually resolved order
  await admin.database
    .from("stock_reservations")
    .update({ status: "released" })
    .eq("store_id", storeId)
    .eq("channel_key", data.channel_key)
    .eq("order_reference", data.external_order_id)
    .eq("status", "reserved");

  return NextResponse.json({ ok: true, order: { id: data.id, sync_status: data.sync_status } });
}
