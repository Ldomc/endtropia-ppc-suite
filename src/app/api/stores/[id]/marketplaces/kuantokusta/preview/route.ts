// Endtropia Hub — Live Diagnostic Preview for KuantoKusta XML Feed (/api/stores/[id]/marketplaces/kuantokusta/preview)

import { NextResponse, type NextRequest } from "next/server";
import { computeKuantoKustaFeedStatsForStore } from "@/lib/marketplaces/kuantokusta/feedServer";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const stats = await computeKuantoKustaFeedStatsForStore(storeId);
  return NextResponse.json({ stats }, { headers: { "Cache-Control": "no-store" } });
}
