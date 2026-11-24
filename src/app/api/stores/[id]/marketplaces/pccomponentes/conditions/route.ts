// Endtropia Hub — Condition Mapper Route Handler
// Scans store products to detect real condition terms and provides official Mirakl codes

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

// Default baseline terms, including standard Movilines & refurbishing taxonomy terms
const BASELINE_CONDITIONS = [
  "Nuevo",
  "Nuevo Sin Sello",
  "Usado",
  "Usado Premium (A+)",
  "Como Nuevo",
  "Nuevo europeo",
  "Nuevo A",
  "Sin sello",
  "Sin Caja",
  "Nuevos",
  "Usado – como nuevo",
  "Como nuevo ( solo abierto)",
  "Perfecto estado",
  "Estado Premium (A+)",
  "Precinto abierto",
  "Como nuevo",
  "Excelente",
  "Bueno",
  "Correcto",
];

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const insforge = await createInsForgeServerClient();

  // Read condition attribute name from config if exists
  const { data: config } = await insforge.database
    .from("store_marketplace_configs")
    .select("condition_attribute")
    .eq("store_id", storeId)
    .eq("channel_key", "pccomponentes")
    .maybeSingle();

  const condAttr = config?.condition_attribute || "pa_estado";

  // Scan products to discover distinct values across the entire catalog (up to 5000 products)
  const { data: products } = await insforge.database
    .from("products")
    .select("attributes, condition")
    .eq("store_id", storeId)
    .limit(5000);

  const discovered = new Set<string>();

  // Add baseline terms
  for (const term of BASELINE_CONDITIONS) {
    discovered.add(term);
  }

  if (products && Array.isArray(products)) {
    for (const prod of products) {
      const attrs = (prod.attributes as Record<string, unknown>) || {};
      const val = attrs[condAttr] ?? attrs.pa_estado ?? prod.condition;
      if (val != null) {
        const strVal = String(val).trim();
        if (strVal.length > 0) {
          discovered.add(strVal);
        }
      }
    }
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
