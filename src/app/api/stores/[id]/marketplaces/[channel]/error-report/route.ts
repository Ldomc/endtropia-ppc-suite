// Endtropia Hub — Dynamic Marketplace Error Report Download Route Handler
// Proxies OF03 rejection report without exposing Mirakl credentials to client

import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { getMiraklChannel } from "@/lib/marketplaces/registry";
import { MiraklMmpClient } from "@/lib/marketplaces/mirakl/client";
import { resolveMiraklEffectiveBaseUrl } from "@/lib/marketplaces/mirakl/platformDiscovery";
import type { SyncSummary } from "@/lib/marketplaces/mirakl/types";

interface RouteContext {
  params: Promise<{ id: string; channel: string }>;
}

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
  const { data: config } = await insforge.database
    .from("store_marketplace_configs")
    .select("environment, shop_id, extra_settings, last_sync_summary")
    .eq("store_id", storeId)
    .eq("channel_key", channelDef.key)
    .maybeSingle();

  const summary = (config?.last_sync_summary as SyncSummary) || {};
  const importId = summary.import_id;

  if (!importId) {
    return NextResponse.json({ error: "No hay ninguna importación reciente registrada." }, { status: 404 });
  }

  const admin = createInsForgeAdminClient();
  const { data: cred } = await admin.database
    .from("store_marketplace_credentials")
    .select("api_key")
    .eq("store_id", storeId)
    .eq("channel_key", channelDef.key)
    .maybeSingle();

  if (!cred?.api_key) {
    return NextResponse.json({ error: "Faltan credenciales del marketplace." }, { status: 400 });
  }

  try {
    const customUrl = (config?.extra_settings as Record<string, unknown> | null)?.custom_api_url;
    const baseUrlOverride = resolveMiraklEffectiveBaseUrl(channelDef.key, config?.environment ?? "test", customUrl);
    const client = new MiraklMmpClient({
      apiKey: cred.api_key.trim(),
      channelKey: channelDef.key,
      environment: config?.environment ?? "test",
      baseUrlOverride,
      shopId: config?.shop_id,
    });
    const csvContent = await client.getErrorReport(importId);
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${channelDef.key}-error-report-${importId}.csv"`,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error al descargar informe de errores";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
