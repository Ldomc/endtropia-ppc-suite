import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { getPeriodBounds, parsePeriodKey } from "@/lib/metrics/periods";
import {
  ORDERS_PAGE_SIZE,
  ORDER_LIST_COLUMNS,
} from "@/lib/stores/getStoreMetricsData";
import type { OrderRecord } from "@/types/domain";

const ordersQuerySchema = z.object({
  store_id: z.string().uuid(),
  period: z.string().optional(),
  status: z.enum(["all", "paid", "failed", "pending"]).default("all"),
  platform: z.string().trim().max(120).optional(),
  q: z.string().trim().max(120).optional(),
  order_ids: z.string().trim().max(2000).optional(),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(50).default(ORDERS_PAGE_SIZE),
});

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const parsed = ordersQuerySchema.safeParse({
    store_id: sp.get("store_id"),
    period: sp.get("period") ?? undefined,
    status: sp.get("status") ?? "all",
    platform: sp.get("platform") ?? undefined,
    q: sp.get("q") ?? undefined,
    order_ids: sp.get("order_ids") ?? undefined,
    page: sp.get("page") ?? 1,
    page_size: sp.get("page_size") ?? ORDERS_PAGE_SIZE,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid orders query parameters." }, { status: 400 });
  }

  const insforge = await createInsForgeServerClient();
  const { data: userData } = await insforge.auth.getCurrentUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { store_id, status, platform, q, order_ids, page, page_size } = parsed.data;
  const period = parsePeriodKey(parsed.data.period);
  const { start, end } = getPeriodBounds(period);

  const from = (page - 1) * page_size;
  const to = from + page_size - 1;

  let query = insforge.database
    .from("orders")
    .select(ORDER_LIST_COLUMNS, { count: "exact" })
    .eq("store_id", store_id)
    .order("ordered_at", { ascending: false })
    .range(from, to);

  if (order_ids) {
    const ids = order_ids
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0)
      .slice(0, 200);
    if (ids.length > 0) {
      query = query.in("woo_order_id", ids);
    }
  } else {
    if (start) query = query.gte("ordered_at", start.toISOString());
    if (end) query = query.lt("ordered_at", end.toISOString());
  }

  if (status === "paid") {
    query = query.in("status", ["processing", "completed"]);
  } else if (status === "failed") {
    query = query.in("status", ["failed", "cancelled", "refunded"]);
  } else if (status === "pending") {
    query = query.not("status", "in", "(processing,completed,failed,cancelled,refunded)");
  }

  if (platform && platform !== "all") {
    query = query.eq("first_platform", platform);
  }

  if (q) {
    const safe = q.replace(/[,()%"*_\\]/g, "").trim();
    if (/^\d{1,9}$/.test(safe)) {
      query = query.eq("woo_order_id", Number(safe));
    } else if (safe) {
      query = query.or(
        `customer_name.ilike.%${safe}%,customer_email.ilike.%${safe}%,customer_city.ilike.%${safe}%,payment_method_title.ilike.%${safe}%`
      );
    }
  }

  const { data, count, error } = await query;
  if (error) {
    console.error("[api/orders] query error:", error.message);
    return NextResponse.json({ error: "No se pudieron consultar los pedidos." }, { status: 403 });
  }

  const orders = ((data ?? []) as unknown as OrderRecord[]).map((row) => ({
    ...row,
    revenue: Number(row.revenue) || 0,
    days_to_purchase: Number(row.days_to_purchase) || 0,
  }));

  const total = count ?? orders.length;
  return NextResponse.json({
    orders,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / page_size)),
  });
}
