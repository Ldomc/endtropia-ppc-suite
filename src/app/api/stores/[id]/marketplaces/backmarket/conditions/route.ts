// Endtropia Hub — BackMarket Condition Discovery Route Handler

import { NextResponse, type NextRequest } from "next/server";
import { BACKMARKET_OFFICIAL_STATES } from "@/lib/marketplaces/backmarket/types";
import { scanStoreConditions } from "@/lib/marketplaces/shared/feedLoader";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { detectedConditions, conditionAttribute } = await scanStoreConditions(storeId, "backmarket");
  return NextResponse.json(
    {
      detectedConditions,
      officialBackMarketStates: BACKMARKET_OFFICIAL_STATES,
      conditionAttribute,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
