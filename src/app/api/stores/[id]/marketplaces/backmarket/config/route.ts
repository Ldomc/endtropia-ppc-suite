// Endtropia Hub — BackMarket Store Configuration Route Handler
// Isolated credentials in store_marketplace_credentials; never leaks Basic token to the client

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import {
  backMarketConfigSchema,
  parseBackMarketExtraSettings,
  type BackMarketConfigPublic,
  type BackMarketSyncSummary,
} from "@/lib/marketplaces/backmarket/types";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const updateBodySchema = backMarketConfigSchema.partial().extend({
  api_key: z.string().trim().max(512).optional(),
});

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const insforge = await createInsForgeServerClient();
  const admin = createInsForgeAdminClient();
  const [cfgRes, modRes, credRes] = await Promise.all([
    insforge.database.from("store_marketplace_configs").select("*").eq("store_id", storeId).eq("channel_key", "backmarket").maybeSingle(),
    insforge.database.from("store_modules").select("enabled").eq("store_id", storeId).eq("module_key", "marketplace_backmarket").maybeSingle(),
    admin.database.from("store_marketplace_credentials").select("api_key").eq("store_id", storeId).eq("channel_key", "backmarket").maybeSingle(),
  ]);

  if (cfgRes.error) {
    return NextResponse.json({ error: "Error al leer configuración de BackMarket." }, { status: 500 });
  }

  const row = cfgRes.data;
  const defaults = backMarketConfigSchema.parse({});
  const rawKey = credRes.data?.api_key?.trim() || "";
  const hasApiKey = rawKey.length > 0;
  const publicConfig: BackMarketConfigPublic = {
    store_id: storeId,
    channel_key: "backmarket",
    module_enabled: Boolean(modRes.data?.enabled),
    enabled: Boolean(row?.enabled ?? false),
    condition_attribute: row?.condition_attribute ?? defaults.condition_attribute,
    condition_mappings: (row?.condition_mappings as Record<string, number>) ?? {},
    ean_priority: Array.isArray(row?.ean_priority) ? row.ean_priority : defaults.ean_priority,
    require_valid_ean: row?.require_valid_ean ?? defaults.require_valid_ean,
    category_filter_mode: (row?.category_filter_mode as "all" | "include" | "exclude") ?? "all",
    selected_categories: Array.isArray(row?.selected_categories) ? row.selected_categories : [],
    price_markup_pct: Number(row?.price_markup_pct ?? defaults.price_markup_pct),
    price_strategy: (row?.price_strategy as BackMarketConfigPublic["price_strategy"]) ?? defaults.price_strategy,
    round_strategy: (row?.round_strategy as BackMarketConfigPublic["round_strategy"]) ?? defaults.round_strategy,
    min_stock_threshold: Number(row?.min_stock_threshold ?? defaults.min_stock_threshold),
    extra_settings: parseBackMarketExtraSettings(row?.extra_settings),
    has_api_key: hasApiKey,
    api_key_last4: rawKey.length >= 4 ? rawKey.slice(-4) : null,
    last_sync_at: row?.last_sync_at ?? null,
    last_sync_status: (row?.last_sync_status as BackMarketConfigPublic["last_sync_status"]) ?? "idle",
    last_sync_summary: (row?.last_sync_summary as BackMarketSyncSummary) ?? {},
  };

  return NextResponse.json({ config: publicConfig }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: csrf.status });

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json().catch(() => null);
  const parsed = updateBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Configuración de BackMarket inválida.", details: parsed.error.format() },
      { status: 400 }
    );
  }

  const { api_key, ...configFields } = parsed.data;
  const insforge = await createInsForgeServerClient();
  const { data: existingRow } = await insforge.database
    .from("store_marketplace_configs")
    .select("channel_key")
    .eq("store_id", storeId)
    .eq("channel_key", "backmarket")
    .maybeSingle();

  const defaults = existingRow
    ? {}
    : {
        condition_mappings: {},
        ean_priority: ["ean_backmarket", "ean", "global_unique_id"],
        leadtime_to_ship: 1,
      };

  const { error: upsertError } = await insforge.database
    .from("store_marketplace_configs")
    .upsert(
      {
        store_id: storeId,
        ...defaults,
        ...configFields,
        channel_key: "backmarket",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key" }
    );

  if (upsertError) {
    console.error("[backmarket-config] upsert error:", upsertError.message);
    return NextResponse.json({ error: "No se pudo guardar la configuración de BackMarket." }, { status: 500 });
  }

  if (api_key && api_key.trim().length > 0) {
    const admin = createInsForgeAdminClient();
    const { error: credError } = await admin.database.from("store_marketplace_credentials").upsert(
      {
        store_id: storeId,
        channel_key: "backmarket",
        api_key: api_key.trim(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key" }
    );
    if (credError) {
      console.error("[backmarket-config] credentials error:", credError.message);
      return NextResponse.json({ error: "Se guardó la configuración pero falló el token API." }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true, message: "Configuración de BackMarket guardada." });
}
