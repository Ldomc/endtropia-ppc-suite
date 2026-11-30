import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const idsSchema = z.array(z.string().uuid()).min(1).max(100);

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rawIds = (request.nextUrl.searchParams.get("ids") ?? "").split(",").filter(Boolean);
  const parsed = idsSchema.safeParse(rawIds);
  if (!parsed.success) {
    return NextResponse.json({ states: [] }, { headers: { "Cache-Control": "no-store" } });
  }

  const client = await createInsForgeServerClient();
  const { data, error } = await client.database
    .from("product_channel_states")
    .select("product_id, channel_key, sync_status, last_sync_error")
    .eq("store_id", storeId)
    .in("product_id", parsed.data);

  if (error) {
    return NextResponse.json({ error: "Error al consultar estados por canal" }, { status: 500 });
  }

  return NextResponse.json({ states: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
}
