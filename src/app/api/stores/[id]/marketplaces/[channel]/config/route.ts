// Endtropia Hub — Dynamic Marketplace Channel Config Route Handler
// Manages commercial configuration and securely isolated credentials for any registered Mirakl channel

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { getMiraklChannel } from "@/lib/marketplaces/registry";
import { validateCustomMiraklUrl } from "@/lib/marketplaces/mirakl/platformDiscovery";
import { marketplaceConfigSchema, type StoreMarketplaceConfigPublic } from "@/lib/marketplaces/mirakl/types";

interface RouteContext {
  params: Promise<{ id: string; channel: string }>;
}

const updateConfigBodySchema = marketplaceConfigSchema.partial().extend({
  api_key: z.string().trim().max(256).optional(),
});

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId, channel: rawChannel } = await context.params;
  const channelDef = getMiraklChannel(rawChannel);
  if (!channelDef) {
    return NextResponse.json({ error: `Canal de marketplace no soportado: ${rawChannel}` }, { status: 404 });
  }

  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const insforge = await createInsForgeServerClient();
  const admin = createInsForgeAdminClient();
  const [configRes, moduleRes, credRes] = await Promise.all([
    insforge.database
      .from("store_marketplace_configs")
      .select("*")
      .eq("store_id", storeId)
      .eq("channel_key", channelDef.key)
      .maybeSingle(),
    insforge.database
      .from("store_modules")
      .select("module_key, enabled")
      .eq("store_id", storeId)
      .in("module_key", channelDef.moduleKeys),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", storeId)
      .eq("channel_key", channelDef.key)
      .maybeSingle(),
  ]);

  if (configRes.error) {
    return NextResponse.json({ error: "Error al leer configuración de marketplace." }, { status: 500 });
  }

  const configData = configRes.data;
  const moduleRows = (moduleRes.data as Array<{ module_key: string; enabled: boolean }> | null) ?? [];
  const moduleEnabled = moduleRows.some((m) => m.enabled);
  const rawKey = credRes.data?.api_key || null;
  const hasApiKey = Boolean(rawKey && rawKey.length > 0);
  const apiKeyLast4 = rawKey && rawKey.length >= 4 ? rawKey.slice(-4) : null;

  const publicConfig: StoreMarketplaceConfigPublic = {
    store_id: storeId,
    channel_key: channelDef.key,
    module_enabled: moduleEnabled,
    enabled: configData?.enabled ?? false,
    environment: configData?.environment ?? (channelDef.urls.test ? "test" : "prod"),
    shop_id: configData?.shop_id ?? null,
    condition_attribute: configData?.condition_attribute ?? "pa_estado",
    condition_mappings: configData?.condition_mappings ?? channelDef.defaultConditionMappings,
    ean_priority: configData?.ean_priority ?? channelDef.defaultEanPriority,
    require_valid_ean: configData?.require_valid_ean ?? true,
    category_filter_mode: configData?.category_filter_mode ?? "all",
    selected_categories: Array.isArray(configData?.selected_categories) ? configData.selected_categories : [],
    price_markup_pct: configData?.price_markup_pct ?? 10.0,
    price_strategy: configData?.price_strategy ?? "prefer_sale",
    round_strategy: configData?.round_strategy ?? "exact",
    min_stock_threshold: configData?.min_stock_threshold ?? 1,
    leadtime_to_ship: configData?.leadtime_to_ship ?? channelDef.defaultLeadtimeToShip,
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

  const { id: storeId, channel: rawChannel } = await context.params;
  const channelDef = getMiraklChannel(rawChannel);
  if (!channelDef) {
    return NextResponse.json({ error: `Canal de marketplace no soportado: ${rawChannel}` }, { status: 404 });
  }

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
  if (configFields.extra_settings) {
    const nextExtra = { ...configFields.extra_settings };
    for (const urlKey of ["custom_api_url", "prod_api_url", "test_api_url"] as const) {
      if (urlKey in nextExtra) {
        const urlCheck = validateCustomMiraklUrl(nextExtra[urlKey]);
        if (!urlCheck.ok) {
          return NextResponse.json({ error: urlCheck.error }, { status: 400 });
        }
        nextExtra[urlKey] = urlCheck.url;
      }
    }
    if ("csv_profile" in nextExtra && nextExtra.csv_profile != null && nextExtra.csv_profile !== "") {
      const p = String(nextExtra.csv_profile);
      if (p !== "standard" && p !== "mediamarkt" && p !== "es_fiscal") {
        return NextResponse.json({ error: "Perfil CSV Mirakl inválido." }, { status: 400 });
      }
    }
    configFields.extra_settings = nextExtra;
  }
  const insforge = await createInsForgeServerClient();
  const { data: existingRow } = await insforge.database
    .from("store_marketplace_configs")
    .select("channel_key")
    .eq("store_id", storeId)
    .eq("channel_key", channelDef.key)
    .maybeSingle();

  const insertDefaults = existingRow
    ? {}
    : {
        condition_mappings: channelDef.defaultConditionMappings,
        ean_priority: channelDef.defaultEanPriority,
        leadtime_to_ship: channelDef.defaultLeadtimeToShip,
      };

  const upsertPayload = {
    store_id: storeId,
    ...insertDefaults,
    ...configFields,
    channel_key: channelDef.key,
    updated_at: new Date().toISOString(),
  };

  const { error: upsertError } = await insforge.database
    .from("store_marketplace_configs")
    .upsert(upsertPayload, { onConflict: "store_id,channel_key" });

  if (upsertError) {
    console.error(`[marketplace-config:${channelDef.key}] upsert error:`, upsertError.message);
    return NextResponse.json({ error: "No se pudo guardar la configuración." }, { status: 500 });
  }

  if (api_key !== undefined && api_key.trim().length > 0) {
    const admin = createInsForgeAdminClient();
    const { error: credError } = await admin.database.from("store_marketplace_credentials").upsert(
      {
        store_id: storeId,
        channel_key: channelDef.key,
        api_key: api_key.trim(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key" }
    );
    if (credError) {
      console.error(`[marketplace-config:${channelDef.key}] credentials upsert error:`, credError.message);
      return NextResponse.json(
        { error: "Se guardó la configuración pero falló el guardado de la clave API." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ ok: true, message: "Configuración guardada correctamente." });
}
