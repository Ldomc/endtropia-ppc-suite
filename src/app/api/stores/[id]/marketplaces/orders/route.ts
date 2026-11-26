// Endtropia Hub — Store Marketplace Orders API (/api/stores/[id]/marketplaces/orders)
// GET: lists recent marketplace orders & active stock reservations (RLS-scoped)
// POST: triggers manual order check & auto-accept run (owner/admin + CSRF)
// PATCH: marks insufficient_stock / failed order as manually resolved (owner/admin + CSRF)

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { processStoreMarketplaceOrders } from "@/lib/marketplaces/orders/orderEngine";
import type { MarketplaceOrderRecord } from "@/lib/marketplaces/orders/types";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const triggerBodySchema = z.object({
  channel_key: z.string().trim().min(1).max(64).optional(),
});

const patchOrderSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(["mark_resolved"]),
});

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const insforge = await createInsForgeServerClient();
  const nowIso = new Date().toISOString();

  const [modRes, ordersRes, reservationsRes] = await Promise.all([
    insforge.database
      .from("store_modules")
      .select("enabled")
      .eq("store_id", storeId)
      .eq("module_key", "order_auto_accept")
      .maybeSingle(),
    insforge.database
      .from("marketplace_orders")
      .select("*")
      .eq("store_id", storeId)
      .order("updated_at", { ascending: false })
      .limit(40),
    insforge.database
      .from("stock_reservations")
      .select("quantity")
      .eq("store_id", storeId)
      .eq("status", "reserved")
      .gt("expires_at", nowIso),
  ]);

  if (ordersRes.error) {
    console.error("[marketplace-orders] GET error:", ordersRes.error.message);
    return NextResponse.json({ error: "Error al cargar pedidos de marketplaces." }, { status: 500 });
  }

  const orders = (ordersRes.data as unknown as MarketplaceOrderRecord[]) ?? [];
  const activeReservationsQty = ((reservationsRes.data as Array<{ quantity: number }> | null) ?? []).reduce(
    (sum, r) => sum + Number(r.quantity || 0),
    0
  );
  const insufficientCount = orders.filter((o) => o.sync_status === "insufficient_stock").length;

  return NextResponse.json(
    {
      module_enabled: Boolean(modRes.data?.enabled),
      can_manage: auth.role === "owner" || auth.role === "admin",
      active_reservations_qty: activeReservationsQty,
      insufficient_stock_count: insufficientCount,
      orders,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rawBody = await request.json().catch(() => ({}));
  const parsed = triggerBodySchema.safeParse(rawBody ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: "Parámetros inválidos." }, { status: 400 });
  }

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
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rawBody = await request.json().catch(() => null);
  const parsed = patchOrderSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const insforge = await createInsForgeServerClient();
  const { data, error } = await insforge.database
    .from("marketplace_orders")
    .update({
      sync_status: "manual_resolved",
      updated_at: new Date().toISOString(),
    })
    .eq("store_id", storeId)
    .eq("id", parsed.data.id)
    .select("id, sync_status")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "No se pudo actualizar el pedido." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, order: data });
}
