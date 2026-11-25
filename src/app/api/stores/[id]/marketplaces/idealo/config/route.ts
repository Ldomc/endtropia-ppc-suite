// Endtropia Hub — Idealo Channel Config API (/api/stores/[id]/marketplaces/idealo/config)
// Manages Idealo XML feed settings, configurable CPC, and optional rotatable feed token

import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import {
  idealoConfigInputSchema,
  parseIdealoExtraSettings,
  type IdealoConfigPublic,
} from "@/lib/marketplaces/idealo/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const putBodySchema = idealoConfigInputSchema.partial().extend({
  regenerate_feed_token: z.boolean().optional(),
});

function generateFeedToken(): string {
  return randomBytes(24).toString("base64url");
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
      .eq("module_key", "marketplace_idealo")
      .maybeSingle(),
    insforge.database
      .from("store_marketplace_configs")
      .select("*")
      .eq("store_id", storeId)
      .eq("channel_key", "idealo")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", storeId)
      .eq("channel_key", "idealo")
      .maybeSingle(),
  ]);

  if (cfgRes.error || !storeRes.data) {
    return NextResponse.json({ error: "Error al cargar configuración de Idealo." }, { status: 500 });
  }

  const rawToken = (credRes.data?.api_key || "").trim();
  const canRevealToken = auth.role === "owner" || auth.role === "admin";
  const extra = parseIdealoExtraSettings(cfgRes.data?.extra_settings);

  const config: IdealoConfigPublic = {
    store_id: storeId,
    store_slug: storeRes.data.slug,
    module_enabled: Boolean(modRes.data?.enabled),
    enabled: cfgRes.data?.enabled ?? false,
    condition_attribute: cfgRes.data?.condition_attribute ?? "pa_estado",
    ean_priority: Array.isArray(cfgRes.data?.ean_priority)
      ? cfgRes.data.ean_priority
      : ["ean_idealo", "ean", "global_unique_id"],
    require_valid_ean: cfgRes.data?.require_valid_ean ?? false,
    category_filter_mode: cfgRes.data?.category_filter_mode ?? "all",
    selected_categories: Array.isArray(cfgRes.data?.selected_categories) ? cfgRes.data.selected_categories : [],
    min_stock_threshold: cfgRes.data?.min_stock_threshold ?? 1,
    extra_settings: extra,
    has_feed_token: rawToken.length > 0,
    feed_token: canRevealToken && rawToken.length > 0 ? rawToken : null,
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
      { error: "Datos de configuración de Idealo inválidos.", details: parsed.error.format() },
      { status: 400 }
    );
  }

  const { regenerate_feed_token, ...fields } = parsed.data;
  const insforge = await createInsForgeServerClient();
  const admin = createInsForgeAdminClient();

  const { error: upsertError } = await insforge.database.from("store_marketplace_configs").upsert(
    {
      store_id: storeId,
      channel_key: "idealo",
      ...fields,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "store_id,channel_key" }
  );

  if (upsertError) {
    console.error("[idealo-config] upsert error:", upsertError.message);
    return NextResponse.json({ error: "No se pudo guardar la configuración de Idealo." }, { status: 500 });
  }

  // Generate/rotate feed_token if requested or when protection is turned on without an existing token
  let rotatedToken: string | null = null;
  const needsTokenCheck = Boolean(regenerate_feed_token || fields.extra_settings?.require_feed_token);
  if (needsTokenCheck) {
    const { data: existingCred } = await admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", storeId)
      .eq("channel_key", "idealo")
      .maybeSingle();

    if (regenerate_feed_token || !existingCred?.api_key) {
      rotatedToken = generateFeedToken();
      await admin.database.from("store_marketplace_credentials").upsert(
        {
          store_id: storeId,
          channel_key: "idealo",
          api_key: rotatedToken,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "store_id,channel_key" }
      );
    }
  }

  return NextResponse.json({
    ok: true,
    feed_token: rotatedToken,
    message: "Configuración de Idealo guardada.",
  });
}
