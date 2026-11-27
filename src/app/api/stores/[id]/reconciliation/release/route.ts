// Endtropia Hub — Release Stale or Active Stock Reservations API (Isla 6B)
// Strictly database-only reservation cleanup; never triggers external marketplace calls

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const releaseSchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("expired_all") }),
  z.object({ mode: z.literal("single"), reservation_id: z.string().uuid() }),
]);

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: csrf.status });

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json().catch(() => null);
  const parsed = releaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parámetros de liberación inválidos." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  const baseQuery = admin.database
    .from("stock_reservations")
    .update({ status: "released" })
    .eq("store_id", storeId)
    .eq("status", "reserved");

  const finalQuery =
    parsed.data.mode === "expired_all"
      ? baseQuery.lte("expires_at", new Date().toISOString())
      : baseQuery.eq("id", parsed.data.reservation_id);

  const { data, error } = await finalQuery.select("id");
  if (error) {
    return NextResponse.json(
      { error: "No se pudieron liberar las reservas.", details: error.message },
      { status: 500 }
    );
  }

  const releasedCount = Array.isArray(data) ? data.length : 0;
  return NextResponse.json({ ok: true, releasedCount });
}
