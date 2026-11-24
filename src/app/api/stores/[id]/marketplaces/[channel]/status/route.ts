// Endtropia Hub — Dynamic Marketplace Import Status Polling Route Handler
// Polls OF02 status via shared executor and updates database summary under admin privileges

import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { getMiraklChannel } from "@/lib/marketplaces/registry";
import { refreshMiraklImportStatus } from "@/lib/marketplaces/mirakl/syncExecutor";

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

  const admin = createInsForgeAdminClient();
  const result = await refreshMiraklImportStatus({ storeId, channelKey: channelDef.key, admin });

  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
