// Endtropia Hub — KuantoKusta KMS Connection Test (/api/stores/[id]/marketplaces/kuantokusta/kms-test)
// Calls GET /api/kms/orders/count to validate x-api-key and environment (prod/test)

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

const bodySchema = z.object({
  kms_api_key: z.string().trim().min(1).max(256).optional(),
  environment: z.enum(["prod", "test"]).optional(),
});

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: csrf.status });

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const parsed = bodySchema.safeParse((await request.json().catch(() => ({}))) ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: "Parámetros inválidos." }, { status: 400 });
  }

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

  const apiKey = parsed.data.kms_api_key || (credRes.data?.secondary_api_key || "").trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "No hay clave KMS configurada. Pega una clave primero." },
      { status: 400 }
    );
  }

  const extra = parseKuantoKustaExtraSettings(cfgRes.data?.extra_settings);
  const environment = parsed.data.environment ?? extra.kms_environment;

  try {
    const adapter = new KuantoKustaOrderAdapter({ kmsApiKey: apiKey, environment, timeoutMs: 10000 });
    const count = await adapter.getOrdersCount();
    return NextResponse.json({ ok: true, count, environment }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error conectando con KuantoKusta KMS.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
