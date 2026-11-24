// Endtropia Hub — Condition Mapper Route Handler
// Scans active in-stock store products (paginated) to detect condition terms and provides Mirakl codes

import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const OFFICIAL_MIRAKL_STATES = [
  { code: 11, label: "11 — Nuevo (Brand New)" },
  { code: 1, label: "1 — Reacondicionado: Como nuevo" },
  { code: 2, label: "2 — Reacondicionado: Muy bueno / Excelente" },
  { code: 3, label: "3 — Reacondicionado: Bueno" },
  { code: 4, label: "4 — Reacondicionado: Correcto" },
];

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const insforge = await createInsForgeServerClient();

  const { data: config } = await insforge.database
    .from("store_marketplace_configs")
    .select("condition_attribute")
    .eq("store_id", storeId)
    .eq("channel_key", "pccomponentes")
    .maybeSingle();

  const condAttr = config?.condition_attribute || "pa_estado";
  const discovered = new Set<string>(["Nuevo"]);

  // Paginate across all active in-stock products to avoid PostgREST row caps
  const PAGE_SIZE = 1000;
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data: products, error } = await insforge.database
      .from("products")
      .select("attributes")
      .eq("store_id", storeId)
      .gt("stock_quantity", 0)
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error || !products || !Array.isArray(products)) break;

    for (const prod of products) {
      const attrs = (prod.attributes as Record<string, unknown>) || {};
      const val = attrs[condAttr] ?? attrs.pa_estado;
      if (val != null) {
        const strVal = String(val).trim();
        if (strVal.length > 0) discovered.add(strVal);
      }
    }

    if (products.length < PAGE_SIZE) break;
  }

  return NextResponse.json(
    {
      detectedConditions: Array.from(discovered),
      officialMiraklStates: OFFICIAL_MIRAKL_STATES,
      conditionAttribute: condAttr,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
