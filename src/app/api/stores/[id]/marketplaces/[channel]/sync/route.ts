// Endtropia Hub — Dynamic Marketplace Sync Route Handler
// Generates RFC 4180 offer CSV and uploads to Mirakl OF01 for any registered channel

import { NextResponse, type NextRequest } from "next/server";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { getMiraklChannel } from "@/lib/marketplaces/registry";
import { executeMiraklChannelSync } from "@/lib/marketplaces/mirakl/syncExecutor";

interface RouteContext {
  params: Promise<{ id: string; channel: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId, channel: rawChannel } = await context.params;
  const channelDef = getMiraklChannel(rawChannel);
  if (!channelDef) {
    return NextResponse.json({ error: `Canal de marketplace no soportado: ${rawChannel}` }, { status: 404 });
  }

  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const result = await executeMiraklChannelSync({ storeId, channelKey: channelDef.key, admin });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, summary: result.summary },
      { status: result.statusCode || 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    import_id: result.import_id,
    summary: result.summary,
  });
}
