// Endtropia Hub — BackMarket Task Polling Route Handler (GET /ws/tasks/{id})

import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { refreshBackMarketTaskStatus } from "@/lib/marketplaces/backmarket/syncExecutor";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createInsForgeAdminClient();
  const data = await refreshBackMarketTaskStatus({ storeId, admin });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
