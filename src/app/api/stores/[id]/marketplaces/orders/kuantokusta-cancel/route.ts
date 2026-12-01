// Endtropia Hub — KuantoKusta Manual Order Rejection API (/api/stores/[id]/marketplaces/orders/kuantokusta-cancel)
// GET: fetches official KMS cancellation reasons; POST: cancels order in KuantoKusta and releases reservations

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { parseKuantoKustaExtraSettings } from "@/lib/marketplaces/kuantokusta/types";
import { KuantoKustaOrderAdapter } from "@/lib/marketplaces/orders/kuantoKustaAdapter";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const cancelBodySchema = z.object({
  order_id: z.string().uuid(),
  reason_id: z.string().trim().min(1).max(120),
  reason_label: z.string().trim().max(200).optional(),
});

async function resolveStoreKuantoKustaAdapter(storeId: string): Promise<KuantoKustaOrderAdapter | null> {
  const admin = createInsForgeAdminClient();
  const [credRes, cfgRes] = await Promise.all([
    admin.database
      .from("store_marketplace_credentials")
      .select("secondary_api_key")
      .eq("store_id", storeId)
      .eq("channel_key", "kuantokusta")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_configs")
      .select("extra_settings")
      .eq("store_id", storeId)
      .eq("channel_key", "kuantokusta")
      .maybeSingle(),
  ]);

  const apiKey = (credRes.data?.secondary_api_key || "").trim();
  if (!apiKey) return null;
  const extra = parseKuantoKustaExtraSettings(cfgRes.data?.extra_settings);
  return new KuantoKustaOrderAdapter({
    kmsApiKey: apiKey,
    environment: extra.kms_environment,
    idSuffix: extra.id_suffix,
  });
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const adapter = await resolveStoreKuantoKustaAdapter(storeId);
  if (!adapter) {
    return NextResponse.json(
      { error: "Falta configurar la clave KMS de KuantoKusta en /marketplaces." },
      { status: 400 }
    );
  }

  try {
    const reasons = await adapter.getCancellationReasons();
    return NextResponse.json({ reasons }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "No se pudieron obtener los motivos de cancelación.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: csrf.status });

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const parsed = cancelBodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Solicitud de rechazo inválida." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  const { data: order } = await admin.database
    .from("marketplace_orders")
    .select("id, channel_key, external_order_id, sync_status")
    .eq("store_id", storeId)
    .eq("id", parsed.data.order_id)
    .maybeSingle();

  if (!order || order.channel_key !== "kuantokusta") {
    return NextResponse.json({ error: "Pedido de KuantoKusta no encontrado." }, { status: 404 });
  }
  if (order.sync_status === "woo_synced" || order.sync_status === "manual_resolved") {
    return NextResponse.json({ error: "Este pedido ya fue procesado o resuelto." }, { status: 409 });
  }

  const adapter = await resolveStoreKuantoKustaAdapter(storeId);
  if (!adapter) {
    return NextResponse.json(
      { error: "Falta configurar la clave KMS de KuantoKusta en /marketplaces." },
      { status: 400 }
    );
  }

  try {
    await adapter.cancelOrder(order.external_order_id, parsed.data.reason_id);
  } catch (err) {
    const message = err instanceof Error ? err.message : "KuantoKusta rechazó la cancelación.";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  const reasonNote = parsed.data.reason_label
    ? `Rechazado manualmente en KuantoKusta (${parsed.data.reason_label})`
    : "Rechazado manualmente en KuantoKusta";

  await Promise.all([
    admin.database
      .from("marketplace_orders")
      .update({
        sync_status: "manual_resolved",
        external_state: "Canceled",
        last_error: reasonNote,
        updated_at: new Date().toISOString(),
      })
      .eq("store_id", storeId)
      .eq("id", order.id),
    admin.database
      .from("stock_reservations")
      .update({ status: "released" })
      .eq("store_id", storeId)
      .eq("channel_key", "kuantokusta")
      .eq("order_reference", order.external_order_id)
      .eq("status", "reserved"),
  ]);

  return NextResponse.json({ ok: true });
}
