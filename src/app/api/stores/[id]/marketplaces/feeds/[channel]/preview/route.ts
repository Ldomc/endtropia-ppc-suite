// Endtropia Hub — Live Diagnostic Preview for Catalog Feeds (/api/stores/[id]/marketplaces/feeds/[channel]/preview)

import { NextResponse, type NextRequest } from "next/server";
import { computeCatalogFeedStatsForStore } from "@/lib/marketplaces/catalogFeeds/feedServer";
import { getCatalogFeedChannel } from "@/lib/marketplaces/catalogFeeds/types";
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

  const stats = await computeCatalogFeedStatsForStore({ storeId, channelKey: def.key });
  return NextResponse.json({ stats }, { headers: { "Cache-Control": "no-store" } });
}
