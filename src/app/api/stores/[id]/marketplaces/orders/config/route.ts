// Endtropia Hub — Order Auto-Acceptance Configuration API (/api/stores/[id]/marketplaces/orders/config)
// Persists per-channel rules, safety buffer, reservation TTL & Woo initial status in store_modules.settings

import { NextResponse, type NextRequest } from "next/server";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { orderAutoAcceptSettingsSchema } from "@/lib/marketplaces/orders/settings";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = orderAutoAcceptSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Configuración de pedidos inválida.", details: parsed.error.format() },
      { status: 400 }
    );
  }

  const admin = createInsForgeAdminClient();
  const { data: existing } = await admin.database
    .from("store_modules")
    .select("enabled")
    .eq("store_id", storeId)
    .eq("module_key", "order_auto_accept")
    .maybeSingle();

  // Preserve Super Admin's `enabled` governance flag strictly; owners/admins only edit `settings`
  const { error } = await admin.database.from("store_modules").upsert(
    {
      store_id: storeId,
      module_key: "order_auto_accept",
      enabled: Boolean(existing?.enabled ?? false),
      settings: parsed.data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "store_id,module_key" }
  );

  if (error) {
    console.error("[orders-config] upsert error:", error.message);
    return NextResponse.json(
      { error: "No se pudo guardar la configuración del motor de pedidos." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, settings: parsed.data });
}
