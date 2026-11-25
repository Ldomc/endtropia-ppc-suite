// Endtropia Hub — Forensic Idealo CPC Click Audit API (/api/stores/[id]/marketplaces/idealo/clicks)
// Aggregates forensic KPIs, daily breakdown, SKU ROAS & bleeders 100% in PostgreSQL RPC + CSV export

import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { getPeriodBounds, parsePeriodKey } from "@/lib/metrics/periods";
import { buildClickAuditCsv } from "@/lib/marketplaces/idealo/clickTracker";
import type { IdealoClickAuditSummary } from "@/lib/marketplaces/idealo/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const EMPTY_SUMMARY: IdealoClickAuditSummary = {
  totalClicks: 0,
  billableClicks: 0,
  botClicks: 0,
  duplicateClicks: 0,
  suspiciousBurstClicks: 0,
  suspiciousBurstCostEur: 0,
  outOfStockClicks: 0,
  outOfStockCostEur: 0,
  idealoRefererClicks: 0,
  nonIdealoRefererClicks: 0,
  mobileClicks: 0,
  desktopClicks: 0,
  estimatedCostEur: 0,
  grossCostEur: 0,
  avgCpcEur: 0,
  attributedOrders: 0,
  attributedRevenueEur: 0,
  bleederCount: 0,
  totalProducts: 0,
  topProducts: [],
  dailyBreakdown: [],
};

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sp = request.nextUrl.searchParams;
  const period = parsePeriodKey(sp.get("period"));
  const customStart = sp.get("start");
  const customEnd = sp.get("end");
  const search = sp.get("search")?.trim() || null;
  const bleedersOnly = sp.get("bleedersOnly") === "1" || sp.get("bleedersOnly") === "true";
  const format = sp.get("format")?.trim().toLowerCase() || "json";

  const page = Math.max(1, Number.parseInt(sp.get("page") || "1", 10) || 1);
  const pageSize = format === "csv" ? 5000 : Math.min(100, Math.max(5, Number.parseInt(sp.get("pageSize") || "25", 10) || 25));
  const offset = format === "csv" ? 0 : (page - 1) * pageSize;

  const { start, end } = getPeriodBounds(period, new Date(), customStart, customEnd);

  const insforge = await createInsForgeServerClient();
  const { data, error } = await insforge.database.rpc("get_channel_click_audit", {
    p_store_id: storeId,
    p_channel_key: "idealo",
    p_start: start ? start.toISOString() : null,
    p_end: end ? end.toISOString() : null,
    p_search: search,
    p_bleeders_only: bleedersOnly,
    p_limit: pageSize,
    p_offset: offset,
  });

  if (error) {
    console.error("[idealo-clicks] RPC error:", error.message);
    return NextResponse.json({ error: "Error al consultar auditoría de clics." }, { status: 500 });
  }

  const summary: IdealoClickAuditSummary = {
    ...EMPTY_SUMMARY,
    ...((data as Partial<IdealoClickAuditSummary> | null) || {}),
  };

  if (format === "csv") {
    const csv = buildClickAuditCsv(summary.topProducts);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="idealo-auditoria-${period}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(
    {
      period,
      start: start ? start.toISOString() : null,
      end: end ? end.toISOString() : null,
      page,
      pageSize,
      summary,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
