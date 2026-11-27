// Endtropia Hub — Catalog & AI Feed Config API (/api/stores/[id]/marketplaces/feeds/[channel]/config)
// Auto-provisions hash32 capability token and persists settings for google_shopping, meta_catalog, openai_feed

import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import {
  catalogFeedConfigInputSchema,
  getCatalogFeedChannel,
  parseCatalogFeedExtraSettings,
  type CatalogFeedConfigPublic,
} from "@/lib/marketplaces/catalogFeeds/types";

interface RouteContext {
  params: Promise<{ id: string; channel: string }>;
}

const putBodySchema = catalogFeedConfigInputSchema.partial().extend({
  regenerate_feed_token: z.boolean().optional(),
});

const generateFeedHash32 = () => randomBytes(16).toString("hex");

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId, channel } = await context.params;
  const def = getCatalogFeedChannel(channel);
  if (!def) {
    return NextResponse.json({ error: "Canal de feed desconocido." }, { status: 404 });
  }

  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const insforge = await createInsForgeServerClient();
  const admin = createInsForgeAdminClient();

  const [storeRes, modRes, cfgRes, credRes] = await Promise.all([
    insforge.database.from("stores").select("slug").eq("id", storeId).maybeSingle(),
    insforge.database
      .from("store_modules")
      .select("enabled")
      .eq("store_id", storeId)
      .eq("module_key", def.moduleKey)
      .maybeSingle(),
    insforge.database
      .from("store_marketplace_configs")
      .select("*")
      .eq("store_id", storeId)
      .eq("channel_key", def.key)
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", storeId)
      .eq("channel_key", def.key)
      .maybeSingle(),
  ]);

  if (cfgRes.error || !storeRes.data) {
    return NextResponse.json(
      { error: `Error al cargar configuración de ${def.label}.` },
      { status: 500 }
    );
  }

  let rawToken = (credRes.data?.api_key || "").trim();
  const canManage = auth.role === "owner" || auth.role === "admin";

  if (!rawToken && canManage) {
    rawToken = generateFeedHash32();
    const { error: credErr } = await admin.database.from("store_marketplace_credentials").upsert(
      {
        store_id: storeId,
        channel_key: def.key,
        api_key: rawToken,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key" }
    );
    if (credErr) {
      return NextResponse.json(
        { error: "No se pudo aprovisionar el token seguro del feed." },
        { status: 500 }
      );
    }
  }

  const extra = parseCatalogFeedExtraSettings(cfgRes.data?.extra_settings, def.key);
  const config: CatalogFeedConfigPublic = {
    channel_key: def.key,
    store_id: storeId,
    store_slug: storeRes.data.slug,
    module_enabled: Boolean(modRes.data?.enabled),
    enabled: cfgRes.data?.enabled ?? false,
    condition_attribute: cfgRes.data?.condition_attribute ?? "pa_estado",
    ean_priority: Array.isArray(cfgRes.data?.ean_priority)
      ? cfgRes.data.ean_priority
      : def.defaultEanPriority,
    require_valid_ean: cfgRes.data?.require_valid_ean ?? false,
    category_filter_mode: cfgRes.data?.category_filter_mode ?? "all",
    selected_categories: Array.isArray(cfgRes.data?.selected_categories)
      ? cfgRes.data.selected_categories
      : [],
    price_markup_pct: Number(cfgRes.data?.price_markup_pct ?? 0),
    price_strategy: cfgRes.data?.price_strategy === "regular_only" ? "regular_only" : "prefer_sale",
    round_strategy:
      cfgRes.data?.round_strategy === "95" || cfgRes.data?.round_strategy === "99"
        ? cfgRes.data.round_strategy
        : "exact",
    min_stock_threshold: Number(cfgRes.data?.min_stock_threshold ?? 1),
    extra_settings: extra,
    has_feed_token: rawToken.length > 0,
    feed_token: canManage && rawToken.length > 0 ? rawToken : null,
  };

  return NextResponse.json({ config }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId, channel } = await context.params;
  const def = getCatalogFeedChannel(channel);
  if (!def) {
    return NextResponse.json({ error: "Canal de feed desconocido." }, { status: 404 });
  }

  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = putBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: `Datos de configuración inválidos para ${def.label}.` },
      { status: 400 }
    );
  }

  const { regenerate_feed_token, ...fields } = parsed.data;
  const insforge = await createInsForgeServerClient();
  const admin = createInsForgeAdminClient();

  if (Object.keys(fields).length > 0) {
    const { data: existingCfg } = await insforge.database
      .from("store_marketplace_configs")
      .select("channel_key")
      .eq("store_id", storeId)
      .eq("channel_key", def.key)
      .maybeSingle();

    const insertDefaults = existingCfg
      ? {}
      : { ean_priority: def.defaultEanPriority, require_valid_ean: false, price_markup_pct: 0 };

    const { error: upsertError } = await insforge.database.from("store_marketplace_configs").upsert(
      {
        store_id: storeId,
        channel_key: def.key,
        ...insertDefaults,
        ...fields,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key" }
    );

    if (upsertError) {
      return NextResponse.json(
        { error: `No se pudo guardar la configuración de ${def.label}.` },
        { status: 500 }
      );
    }
  }

  let newFeedToken: string | undefined;
  if (regenerate_feed_token) {
    newFeedToken = generateFeedHash32();
    const { error: credErr } = await admin.database.from("store_marketplace_credentials").upsert(
      {
        store_id: storeId,
        channel_key: def.key,
        api_key: newFeedToken,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key" }
    );
    if (credErr) {
      return NextResponse.json(
        { error: "Configuración guardada, pero falló la regeneración del token." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json(
    { ok: true, ...(newFeedToken ? { feed_token: newFeedToken } : {}) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
