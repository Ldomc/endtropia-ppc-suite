// Endtropia Hub — Idealo CPC Click Audit API (/api/stores/[id]/marketplaces/idealo/clicks)
// Returns billable vs bot/duplicate click counts, estimated CPC cost, and top clicked products

import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { aggregateClickAudit } from "@/lib/marketplaces/idealo/clickTracker";
import type { IdealoClickRow } from "@/lib/marketplaces/idealo/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function resolveStartDate(period: string): Date {
  const now = new Date();
  if (period === "7d") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  if (period === "30d") {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  // Default: this_month (consistent with Endtropia Hub global default)
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const period = request.nextUrl.searchParams.get("period") || "this_month";
  const startDate = resolveStartDate(period);

  const insforge = await createInsForgeServerClient();
  // ponytail: caps click audit query at 5000 rows per window; migrate to SQL RPC aggregation if a store exceeds 5k clicks/month
  const { data: clicks, error } = await insforge.database
    .from("channel_clicks")
    .select("id, product_id, sku, cpc_eur, is_bot, is_duplicate, clicked_at")
    .eq("store_id", storeId)
    .eq("channel_key", "idealo")
    .gte("clicked_at", startDate.toISOString())
    .order("clicked_at", { ascending: false })
    .limit(5000);

  if (error) {
    return NextResponse.json({ error: "Error al consultar auditoría de clics." }, { status: 500 });
  }

  const rawRows = (clicks as IdealoClickRow[] | null) || [];
  const productIds = Array.from(
    new Set(rawRows.map((r) => r.product_id).filter((id): id is string => Boolean(id)))
  );

  const titleById = new Map<string, string>();
  if (productIds.length > 0) {
    const { data: prods } = await insforge.database
      .from("products")
      .select("id, title")
      .eq("store_id", storeId)
      .in("id", productIds.slice(0, 200));
    for (const p of (prods as Array<{ id: string; title: string }> | null) || []) {
      titleById.set(p.id, p.title);
    }
  }

  const enriched: IdealoClickRow[] = rawRows.map((r) => ({
    ...r,
    product_title: r.product_id ? titleById.get(r.product_id) ?? null : null,
  }));

  const summary = aggregateClickAudit(enriched);

  return NextResponse.json(
    {
      period,
      since: startDate.toISOString(),
      summary,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
