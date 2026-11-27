// Endtropia Hub — BackMarket Manual Sync Trigger Route Handler

import { NextResponse, type NextRequest } from "next/server";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { executeBackMarketSync } from "@/lib/marketplaces/backmarket/syncExecutor";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: csrf.status });

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createInsForgeAdminClient();
  const result = await executeBackMarketSync({ storeId, admin });
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error || "Error al sincronizar con BackMarket.", summary: result.summary },
      { status: result.statusCode || 500 }
    );
  }
  return NextResponse.json({ ok: true, summary: result.summary }, { headers: { "Cache-Control": "no-store" } });
}
