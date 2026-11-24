// Endtropia Hub — Mirakl Offer Export & Upload Sync Route Handler
// Generates RFC 4180 offer CSV and uploads to Mirakl OF01 asynchronously

import { NextResponse, type NextRequest } from "next/server";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { executePcComponentesSync } from "@/lib/marketplaces/mirakl/syncExecutor";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const result = await executePcComponentesSync({ storeId, admin });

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
