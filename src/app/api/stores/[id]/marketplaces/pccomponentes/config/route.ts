// Endtropia Hub — PcComponentes Config Route Handler
// Manages commercial marketplace configuration and securely isolated credentials

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { marketplaceConfigSchema, type StoreMarketplaceConfigPublic } from "@/lib/marketplaces/mirakl/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const updateConfigBodySchema = marketplaceConfigSchema.partial().extend({
  api_key: z.string().trim().max(256).optional(),
});

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const insforge = await createInsForgeServerClient();
  const { data: configData, error: configError } = await insforge.database
    .from("store_marketplace_configs")
    .select("*")
    .eq("store_id", storeId)
    .eq("channel_key", "pccomponentes")
    .maybeSingle();

  if (configError) {
    return NextResponse.json({ error: "Error al leer configuración de marketplace." }, { status: 500 });
  }

  // Check credential existence via admin client without exposing full key
  const admin = createInsForgeAdminClient();
  const { data: credData } = await admin.database
    .from("store_marketplace_credentials")
    .select("api_key")
    .eq("store_id", storeId)
    .eq("channel_key", "pccomponentes")
    .maybeSingle();

  const rawKey = credData?.api_key || null;
  const hasApiKey = Boolean(rawKey && rawKey.length > 0);
  const apiKeyLast4 = rawKey && rawKey.length >= 4 ? rawKey.slice(-4) : null;

  const publicConfig: StoreMarketplaceConfigPublic = {
    store_id: storeId,
    channel_key: "pccomponentes",
    enabled: configData?.enabled ?? false,
    environment: configData?.environment ?? "test",
    shop_id: configData?.shop_id ?? null,
    condition_attribute: configData?.condition_attribute ?? "pa_estado",
    condition_mappings: configData?.condition_mappings ?? {
      Nuevo: 11,
      "Como nuevo": 1,
      Excelente: 2,
      Bueno: 3,
    },
    ean_priority: configData?.ean_priority ?? ["ean_pccomponentes", "ean", "global_unique_id"],
    require_valid_ean: configData?.require_valid_ean ?? true,
    category_filter_mode: configData?.category_filter_mode ?? "all",
    selected_categories: Array.isArray(configData?.selected_categories) ? configData.selected_categories : [],
    price_markup_pct: configData?.price_markup_pct ?? 10.0,
    price_strategy: configData?.price_strategy ?? "prefer_sale",
    round_strategy: configData?.round_strategy ?? "exact",
    min_stock_threshold: configData?.min_stock_threshold ?? 1,
    leadtime_to_ship: configData?.leadtime_to_ship ?? 1,
    extra_settings: configData?.extra_settings ?? {},
    has_api_key: hasApiKey,
    api_key_last4: apiKeyLast4,
    last_sync_at: configData?.last_sync_at ?? null,
    last_sync_status: configData?.last_sync_status ?? "idle",
    last_sync_summary: configData?.last_sync_summary ?? {},
  };

  return NextResponse.json({ config: publicConfig }, { headers: { "Cache-Control": "no-store" } });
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
  const parsed = updateConfigBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos de configuración inválidos.", details: parsed.error.format() },
      { status: 400 }
    );
  }

  const { api_key, ...configFields } = parsed.data;

  // 1. Upsert public configuration
  const insforge = await createInsForgeServerClient();
  const upsertPayload = {
    store_id: storeId,
    channel_key: "pccomponentes",
    ...configFields,
    updated_at: new Date().toISOString(),
  };

  const { error: upsertError } = await insforge.database
    .from("store_marketplace_configs")
    .upsert(upsertPayload, { onConflict: "store_id,channel_key" });

  if (upsertError) {
    console.error("[marketplace-config] upsert error:", upsertError.message);
    return NextResponse.json({ error: "No se pudo guardar la configuración." }, { status: 500 });
  }

  // 2. If API Key was provided, upsert into store_marketplace_credentials
  if (api_key !== undefined) {
    const admin = createInsForgeAdminClient();
    if (api_key.trim().length > 0) {
      await admin.database.from("store_marketplace_credentials").upsert(
        {
          store_id: storeId,
          channel_key: "pccomponentes",
          api_key: api_key.trim(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "store_id,channel_key" }
      );
    }
  }

  return NextResponse.json({ ok: true, message: "Configuración guardada correctamente." });
}
