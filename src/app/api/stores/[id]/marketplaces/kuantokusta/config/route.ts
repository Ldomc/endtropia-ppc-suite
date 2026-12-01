// Endtropia Hub — KuantoKusta Channel Config API (/api/stores/[id]/marketplaces/kuantokusta/config)
// Auto-provisions a mandatory 32-char hex capability token per store and manages MKP/DUO feed settings

import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import {
  kuantoKustaConfigInputSchema,
  parseKuantoKustaExtraSettings,
  type KuantoKustaConfigPublic,
} from "@/lib/marketplaces/kuantokusta/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const putBodySchema = kuantoKustaConfigInputSchema.partial().extend({
  regenerate_feed_token: z.boolean().optional(),
  kms_api_key: z.string().trim().max(256).optional(),
  clear_kms_api_key: z.boolean().optional(),
  kms_environment: z.enum(["prod", "test"]).optional(),
});

function generateFeedHash32(): string {
  return randomBytes(16).toString("hex");
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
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
      .eq("module_key", "marketplace_kuantokusta")
      .maybeSingle(),
    insforge.database
      .from("store_marketplace_configs")
      .select("*")
      .eq("store_id", storeId)
      .eq("channel_key", "kuantokusta")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key, secondary_api_key")
      .eq("store_id", storeId)
      .eq("channel_key", "kuantokusta")
      .maybeSingle(),
  ]);

  if (cfgRes.error || !storeRes.data) {
    return NextResponse.json(
      { error: "Error al cargar configuración de KuantoKusta." },
      { status: 500 }
    );
  }

  let rawToken = (credRes.data?.api_key || "").trim();
  const canManage = auth.role === "owner" || auth.role === "admin";

  // Auto-provision mandatory 32-char capability hash on first visit by owner/admin
  if (!rawToken && canManage) {
    rawToken = generateFeedHash32();
    const { error: credErr } = await admin.database.from("store_marketplace_credentials").upsert(
      {
        store_id: storeId,
        channel_key: "kuantokusta",
        api_key: rawToken,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key" }
    );
    if (credErr) {
      console.error("[kuantokusta-config] token auto-provision error:", credErr.message);
      return NextResponse.json(
        { error: "No se pudo aprovisionar el token seguro del feed." },
        { status: 500 }
      );
    }
  }

  const rawKmsKey = (credRes.data?.secondary_api_key || "").trim();
  const extra = parseKuantoKustaExtraSettings(cfgRes.data?.extra_settings);

  const config: KuantoKustaConfigPublic = {
    store_id: storeId,
    store_slug: storeRes.data.slug,
    module_enabled: Boolean(modRes.data?.enabled),
    enabled: cfgRes.data?.enabled ?? false,
    condition_attribute: cfgRes.data?.condition_attribute ?? "pa_estado",
    ean_priority: Array.isArray(cfgRes.data?.ean_priority)
      ? cfgRes.data.ean_priority
      : ["ean_kuantokusta", "ean", "global_unique_id"],
    require_valid_ean: cfgRes.data?.require_valid_ean ?? false,
    category_filter_mode: cfgRes.data?.category_filter_mode ?? "all",
    selected_categories: Array.isArray(cfgRes.data?.selected_categories)
      ? cfgRes.data.selected_categories
      : [],
    price_markup_pct: Number(cfgRes.data?.price_markup_pct ?? 7),
    price_strategy: cfgRes.data?.price_strategy ?? "prefer_sale",
    round_strategy: cfgRes.data?.round_strategy ?? "exact",
    min_stock_threshold: cfgRes.data?.min_stock_threshold ?? 1,
    extra_settings: extra,
    has_feed_token: rawToken.length > 0,
    feed_token: canManage && rawToken.length > 0 ? rawToken : null,
    has_kms_api_key: rawKmsKey.length > 0,
    kms_api_key_last4: rawKmsKey.length >= 4 ? rawKmsKey.slice(-4) : null,
  };

  return NextResponse.json({ config }, { headers: { "Cache-Control": "no-store" } });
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
  const parsed = putBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos de configuración de KuantoKusta inválidos.", details: parsed.error.format() },
      { status: 400 }
    );
  }

  const { regenerate_feed_token, kms_api_key, clear_kms_api_key, kms_environment, ...fields } = parsed.data;
  const insforge = await createInsForgeServerClient();
  const admin = createInsForgeAdminClient();

  if (Object.keys(fields).length > 0 || kms_environment !== undefined) {
    const { data: existingCfg } = await insforge.database
      .from("store_marketplace_configs")
      .select("channel_key, extra_settings")
      .eq("store_id", storeId)
      .eq("channel_key", "kuantokusta")
      .maybeSingle();

    const insertDefaults = existingCfg
      ? {}
      : {
          ean_priority: ["ean_kuantokusta", "ean", "global_unique_id"],
          require_valid_ean: false,
          price_markup_pct: 7,
        };

    const mergedExtra =
      kms_environment !== undefined
        ? {
            ...parseKuantoKustaExtraSettings(fields.extra_settings ?? existingCfg?.extra_settings),
            kms_environment,
          }
        : fields.extra_settings;

    const { error: upsertError } = await insforge.database.from("store_marketplace_configs").upsert(
      {
        store_id: storeId,
        channel_key: "kuantokusta",
        ...insertDefaults,
        ...fields,
        ...(mergedExtra !== undefined ? { extra_settings: mergedExtra } : {}),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key" }
    );

    if (upsertError) {
      console.error("[kuantokusta-config] upsert error:", upsertError.message);
      return NextResponse.json(
        { error: "No se pudo guardar la configuración de KuantoKusta." },
        { status: 500 }
      );
    }
  }

  const { data: existingCred } = await admin.database
    .from("store_marketplace_credentials")
    .select("api_key, secondary_api_key")
    .eq("store_id", storeId)
    .eq("channel_key", "kuantokusta")
    .maybeSingle();

  let rotatedToken: string | null = null;
  const effectiveFeedToken =
    regenerate_feed_token || !existingCred?.api_key ? generateFeedHash32() : existingCred.api_key;
  if (regenerate_feed_token || !existingCred?.api_key) {
    rotatedToken = effectiveFeedToken;
  }

  const shouldUpdateKms = clear_kms_api_key || (kms_api_key !== undefined && kms_api_key.length > 0);
  const nextKmsKey = clear_kms_api_key
    ? null
    : kms_api_key && kms_api_key.length > 0
    ? kms_api_key
    : existingCred?.secondary_api_key ?? null;

  if (rotatedToken || shouldUpdateKms) {
    const { error: credErr } = await admin.database.from("store_marketplace_credentials").upsert(
      {
        store_id: storeId,
        channel_key: "kuantokusta",
        api_key: effectiveFeedToken,
        secondary_api_key: nextKmsKey,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key" }
    );
    if (credErr) {
      console.error("[kuantokusta-config] credentials upsert error:", credErr.message);
      return NextResponse.json(
        { error: "No se pudieron guardar las credenciales de KuantoKusta." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({
    ok: true,
    feed_token: rotatedToken,
    message: "Configuración de KuantoKusta guardada.",
  });
}
