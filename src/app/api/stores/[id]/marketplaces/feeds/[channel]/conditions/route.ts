// Endtropia Hub — Dynamic pa_estado Condition Detector for Catalog & AI Feeds

import { NextResponse, type NextRequest } from "next/server";
import { getCatalogFeedChannel } from "@/lib/marketplaces/catalogFeeds/types";
import { scanStoreConditions } from "@/lib/marketplaces/shared/feedLoader";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string; channel: string }>;
}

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

  const result = await scanStoreConditions(storeId, def.key);
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
