// Endtropia Hub — Per-Product Marketplace Overrides Route Handler (Isla 5B-4)
// RLS-scoped GET/PUT for product_channel_overrides with cross-tenant product ownership checks

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { getImplementedChannels } from "@/lib/marketplaces/channelCatalog";
import {
  isDefaultOverride,
  productOverrideInputSchema,
  type ChannelOverrideMeta,
  type ProductOverrideRecord,
  type PublishStatus,
} from "@/lib/marketplaces/productOverrides";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string; productId: string }>;
}

const uuidSchema = z.string().uuid();

interface RawOverrideRow {
  channel_key: string;
  custom_title: string | null;
  custom_price: number | string | null;
  safety_stock: number | string | null;
  publish_status: PublishStatus;
  sync_status: "synced" | "pending" | "error";
  last_sync_error: string | null;
  last_synced_at: string | null;
  updated_at: string | null;
}

function mapOverrideRow(row: RawOverrideRow): ProductOverrideRecord {
  const parsedPrice =
    row.custom_price != null && row.custom_price !== "" ? Number(row.custom_price) : null;
  return {
    channel_key: row.channel_key,
    custom_title: row.custom_title ?? null,
    custom_price: parsedPrice != null && Number.isFinite(parsedPrice) ? parsedPrice : null,
    safety_stock: Math.max(0, Math.trunc(Number(row.safety_stock) || 0)),
    publish_status: row.publish_status || "published",
    sync_status: row.sync_status || "synced",
    last_sync_error: row.last_sync_error ?? null,
    last_synced_at: row.last_synced_at ?? null,
    updated_at: row.updated_at ?? null,
  };
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId, productId } = await context.params;
  if (!uuidSchema.safeParse(productId).success) {
    return NextResponse.json({ error: "Identificador de producto inválido." }, { status: 400 });
  }

  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const client = await createInsForgeServerClient();
  const nowIso = new Date().toISOString();

  const [productRes, overridesRes, modulesRes, configsRes, reservationsRes] = await Promise.all([
    client.database
      .from("products")
      .select("id")
      .eq("store_id", storeId)
      .eq("id", productId)
      .maybeSingle(),
    client.database
      .from("product_channel_overrides")
      .select(
        "channel_key, custom_title, custom_price, safety_stock, publish_status, sync_status, last_sync_error, last_synced_at, updated_at"
      )
      .eq("store_id", storeId)
      .eq("product_id", productId),
    client.database
      .from("store_modules")
      .select("module_key, enabled")
      .eq("store_id", storeId),
    client.database
      .from("store_marketplace_configs")
      .select("channel_key, enabled")
      .eq("store_id", storeId),
    client.database
      .from("stock_reservations")
      .select("quantity")
      .eq("store_id", storeId)
      .eq("product_id", productId)
      .eq("status", "reserved")
      .gt("expires_at", nowIso),
  ]);

  if (productRes.error) {
    return NextResponse.json({ error: "Error al verificar el producto." }, { status: 500 });
  }
  if (!productRes.data) {
    return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });
  }
  if (overridesRes.error) {
    return NextResponse.json({ error: "Error al cargar overrides de canales." }, { status: 500 });
  }

  const enabledModules = new Set<string>();
  for (const row of (modulesRes.data as Array<{ module_key: string; enabled: boolean }> | null) ?? []) {
    if (row.enabled) enabledModules.add(row.module_key);
  }

  const enabledConfigs = new Set<string>();
  for (const row of (configsRes.data as Array<{ channel_key: string; enabled: boolean }> | null) ?? []) {
    if (row.enabled) enabledConfigs.add(row.channel_key);
  }

  const channelsMeta: Record<string, ChannelOverrideMeta> = {};
  for (const ch of getImplementedChannels()) {
    channelsMeta[ch.key] = {
      channel_key: ch.key,
      module_enabled: ch.moduleKeys.some((k) => enabledModules.has(k)),
      config_enabled: enabledConfigs.has(ch.key),
    };
  }

  const overrides: Record<string, ProductOverrideRecord> = {};
  for (const row of (overridesRes.data as RawOverrideRow[] | null) ?? []) {
    overrides[row.channel_key] = mapOverrideRow(row);
  }

  let activeReservationsTotal = 0;
  for (const row of (reservationsRes.data as Array<{ quantity: number }> | null) ?? []) {
    activeReservationsTotal += Math.max(0, Math.trunc(Number(row.quantity) || 0));
  }

  return NextResponse.json(
    {
      overrides,
      channelsMeta,
      activeReservationsTotal,
      canEdit: auth.role === "owner" || auth.role === "admin",
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId, productId } = await context.params;
  if (!uuidSchema.safeParse(productId).success) {
    return NextResponse.json({ error: "Identificador de producto inválido." }, { status: 400 });
  }

  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const bodyRaw = await request.json().catch(() => null);
  const parsed = productOverrideInputSchema.safeParse(bodyRaw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Datos de override inválidos.";
    return NextResponse.json(
      { error: firstIssue, details: parsed.error.format() },
      { status: 400 }
    );
  }

  const client = await createInsForgeServerClient();
  const { data: productRow, error: productErr } = await client.database
    .from("products")
    .select("id")
    .eq("store_id", storeId)
    .eq("id", productId)
    .maybeSingle();

  if (productErr) {
    return NextResponse.json({ error: "Error al verificar el producto." }, { status: 500 });
  }
  if (!productRow) {
    return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });
  }

  const input = parsed.data;
  if (isDefaultOverride(input)) {
    const { error: deleteErr } = await client.database
      .from("product_channel_overrides")
      .delete()
      .eq("store_id", storeId)
      .eq("product_id", productId)
      .eq("channel_key", input.channel_key);

    if (deleteErr) {
      return NextResponse.json({ error: "No se pudo restablecer el override." }, { status: 500 });
    }
    return NextResponse.json({ ok: true, deleted: true, override: null });
  }

  const { data: savedRow, error: upsertErr } = await client.database
    .from("product_channel_overrides")
    .upsert(
      {
        store_id: storeId,
        product_id: productId,
        channel_key: input.channel_key,
        custom_title: input.custom_title,
        custom_price: input.custom_price,
        safety_stock: input.safety_stock,
        publish_status: input.publish_status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,product_id,channel_key" }
    )
    .select(
      "channel_key, custom_title, custom_price, safety_stock, publish_status, sync_status, last_sync_error, last_synced_at, updated_at"
    )
    .single();

  if (upsertErr || !savedRow) {
    return NextResponse.json({ error: "No se pudo guardar el override del canal." }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    deleted: false,
    override: mapOverrideRow(savedRow as RawOverrideRow),
  });
}
