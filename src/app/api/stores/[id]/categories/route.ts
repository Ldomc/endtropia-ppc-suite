// Endtropia Hub — Store Categories API Route Handler
// Returns distinct categories present in the store's PIM catalog

import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeServerClient } from "@/lib/insforge/server";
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

  const insforge = await createInsForgeServerClient();
  const { data, error } = await insforge.database.rpc("get_store_categories", {
    p_store_id: storeId,
  });

  if (error) {
    console.error("[store-categories] RPC error:", error.message);
    return NextResponse.json({ error: "Error al consultar categorías de la tienda." }, { status: 500 });
  }

  return NextResponse.json(
    { categories: Array.isArray(data) ? data : [] },
    { headers: { "Cache-Control": "no-store, private" } }
  );
}
