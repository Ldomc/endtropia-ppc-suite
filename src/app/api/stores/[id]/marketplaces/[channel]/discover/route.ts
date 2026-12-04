// Endtropia Hub — Mirakl Platform Metadata Auto-Discovery Endpoint (OF61 States & AF01 Offer Fields)
// Calls Mirakl REST API from server without exposing credentials and caches discovered metadata in extra_settings

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { getMiraklChannel } from "@/lib/marketplaces/registry";
import {
  discoverMiraklPlatformMetadata,
  resolveMiraklEffectiveBaseUrl,
  validateCustomMiraklUrl,
} from "@/lib/marketplaces/mirakl/platformDiscovery";
import { pickMiraklCustomUrlForEnv } from "@/lib/marketplaces/mirakl/types";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string; channel: string }>;
}

const discoverBodySchema = z.object({
  environment: z.enum(["test", "prod"]).optional(),
  shop_id: z.string().trim().max(64).nullable().optional(),
  custom_api_url: z.string().trim().max(256).nullable().optional(),
});

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: csrf.status });

  const { id: storeId, channel: rawChannel } = await context.params;
  const channelDef = getMiraklChannel(rawChannel);
  if (!channelDef) {
    return NextResponse.json({ error: `Canal Mirakl no soportado: ${rawChannel}` }, { status: 404 });
  }

  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const bodyRaw = await request.json().catch(() => ({}));
  const parsedBody = discoverBodySchema.safeParse(bodyRaw);
  if (!parsedBody.success) {
    return NextResponse.json({ error: "Parámetros de detección inválidos." }, { status: 400 });
  }

  const insforge = await createInsForgeServerClient();
  const admin = createInsForgeAdminClient();
  const [cfgRes, credRes] = await Promise.all([
    insforge.database
      .from("store_marketplace_configs")
      .select("*")
      .eq("store_id", storeId)
      .eq("channel_key", channelDef.key)
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", storeId)
      .eq("channel_key", channelDef.key)
      .maybeSingle(),
  ]);

  const apiKey = (credRes.data?.api_key || "").trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: `Guarda primero la clave API de ${channelDef.label} para detectar OF61/AF01.` },
      { status: 400 }
    );
  }

  const existingExtra = ((cfgRes.data?.extra_settings as Record<string, unknown>) || {});
  const env = parsedBody.data.environment ?? (cfgRes.data?.environment as "test" | "prod") ?? "test";
  const rawCustomUrl =
    parsedBody.data.custom_api_url !== undefined
      ? parsedBody.data.custom_api_url
      : pickMiraklCustomUrlForEnv(existingExtra, env);

  const urlCheck = validateCustomMiraklUrl(rawCustomUrl);
  if (!urlCheck.ok) {
    return NextResponse.json({ error: urlCheck.error }, { status: 400 });
  }

  const shopId =
    parsedBody.data.shop_id !== undefined ? parsedBody.data.shop_id : cfgRes.data?.shop_id ?? null;

  let baseUrl: string;
  try {
    baseUrl = resolveMiraklEffectiveBaseUrl(channelDef.key, env, urlCheck.url);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "URL base Mirakl no disponible." },
      { status: 400 }
    );
  }

  try {
    const result = await discoverMiraklPlatformMetadata({ baseUrl, apiKey, shopId });
    const envUrlKey = env === "prod" ? "prod_api_url" : "test_api_url";
    const nextExtra: Record<string, unknown> = {
      ...existingExtra,
      ...(parsedBody.data.custom_api_url !== undefined ? { [envUrlKey]: urlCheck.url } : {}),
      discovered_states: result.states,
      discovered_offer_fields: result.additionalFields,
      recommended_csv_profile: result.recommendedCsvProfile,
      discovered_at: result.discoveredAt,
    };

    await insforge.database.from("store_marketplace_configs").upsert(
      {
        store_id: storeId,
        channel_key: channelDef.key,
        extra_settings: nextExtra,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key" }
    );

    return NextResponse.json({ ok: true, baseUrl, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : `No se pudo consultar OF61/AF01 en ${channelDef.label}.` },
      { status: 502 }
    );
  }
}
