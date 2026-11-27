// Endtropia Hub — Semantic Stock & Title Reconciliation Audit API (Isla 6B)

import { NextResponse, type NextRequest } from "next/server";
import { runStoreStockReconciliation } from "@/lib/reconciliation/reconciliationService";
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

  try {
    const report = await runStoreStockReconciliation(storeId);
    return NextResponse.json({ report }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error al ejecutar la auditoría de conciliación." },
      { status: 500 }
    );
  }
}
