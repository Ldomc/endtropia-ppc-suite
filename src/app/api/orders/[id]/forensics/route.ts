import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { auditIdentityCoherence } from "@/lib/fraud/fraudAuditor";
import {
  findRelatedCustomerOrders,
  isPublicIp,
  normalizeDni,
  normalizeEmail,
  normalizePhone,
} from "@/lib/fraud/identityMatching";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { PAID_ORDER_STATUSES } from "@/lib/metrics/commissions";
import type { OrderRecord } from "@/types/domain";

const FORENSIC_COLUMNS =
  "id,store_id,woo_order_id,revenue,currency,status,first_platform,first_detail,last_platform,last_detail,device_type,utm_source,utm_campaign,days_to_purchase,payment_method,payment_method_title,customer_name,customer_email,customer_phone,customer_dni,customer_address,customer_city,customer_postcode,customer_ip,lead_status,crm_notes,ordered_at";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function escapePostgrest(value: string): string {
  return value.replace(/[,()"]/g, "").trim();
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const orderRowId = Number(id);
  const storeId = request.nextUrl.searchParams.get("store_id");

  if (!Number.isInteger(orderRowId) || orderRowId <= 0 || !z.string().uuid().safeParse(storeId).success) {
    return NextResponse.json({ error: "Valid order id and store_id required." }, { status: 400 });
  }

  const insforge = await createInsForgeServerClient();
  const { data: userData } = await insforge.auth.getCurrentUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data: targetRaw, error: targetError } = await insforge.database
    .from("orders")
    .select(FORENSIC_COLUMNS)
    .eq("id", orderRowId)
    .eq("store_id", storeId as string)
    .maybeSingle();

  if (targetError) {
    return NextResponse.json({ error: targetError.message }, { status: 403 });
  }
  if (!targetRaw) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const target = {
    ...(targetRaw as unknown as OrderRecord),
    revenue: Number((targetRaw as unknown as OrderRecord).revenue) || 0,
    days_to_purchase: Number((targetRaw as unknown as OrderRecord).days_to_purchase) || 0,
  };

  // Indexed lookup across the store's entire history using partial indexes on IP/email/phone/DNI.
  const filters: string[] = [];
  const ip = isPublicIp(target.customer_ip);
  const email = normalizeEmail(target.customer_email);
  const phone = normalizePhone(target.customer_phone);
  const dni = normalizeDni(target.customer_dni);

  if (ip) filters.push(`customer_ip.eq.${escapePostgrest(ip)}`);
  if (email) filters.push(`customer_email.eq.${escapePostgrest(email)}`);
  if (phone.length >= 8) filters.push(`customer_phone.ilike.%${escapePostgrest(phone)}`);
  if (dni.length >= 6) filters.push(`customer_dni.ilike.${escapePostgrest(dni)}`);

  let candidates: OrderRecord[] = [];
  if (filters.length > 0) {
    const { data: relatedRaw } = await insforge.database
      .from("orders")
      .select(FORENSIC_COLUMNS)
      .eq("store_id", storeId as string)
      .neq("id", target.id)
      .or(filters.join(","))
      .order("ordered_at", { ascending: false })
      .limit(100);

    candidates = ((relatedRaw ?? []) as unknown as OrderRecord[]).map((row) => ({
      ...row,
      revenue: Number(row.revenue) || 0,
      days_to_purchase: Number(row.days_to_purchase) || 0,
    }));
  }

  const relatedOrders = findRelatedCustomerOrders(target, candidates);
  const audit = auditIdentityCoherence(target, relatedOrders);
  const succeededOrder = relatedOrders.find((r) =>
    PAID_ORDER_STATUSES.has(r.status.toLowerCase())
  ) ?? null;

  return NextResponse.json({
    order: target,
    relatedOrders,
    audit,
    succeededOrder,
  });
}
