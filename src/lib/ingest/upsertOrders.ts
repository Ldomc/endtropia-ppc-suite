import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { cleanSpanishPhone, type IncomingOrderInput } from "./ordersIngest";

function toIsoOrNull(raw?: string | null): string | null {
  if (!raw) return null;
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

export async function upsertIncomingOrders(
  storeId: string,
  incomingOrders: IncomingOrderInput[]
): Promise<{ processed: number; error: string | null }> {
  if (incomingOrders.length === 0) {
    return { processed: 0, error: null };
  }

  const payload = incomingOrders.map((item) => ({
    event: item.event ?? "conversion_insert",
    woo_order_id: item.order_id,
    woo_customer_id: item.user_id ?? item.customer_id ?? null,
    revenue: item.revenue !== undefined ? Number(item.revenue.toFixed(2)) : null,
    currency: item.moneda ?? item.currency ?? null,
    status: item.estado ?? item.status ?? null,
    first_platform: item.first_platform ?? null,
    first_detail: item.first_detail ?? null,
    last_platform: item.last_platform ?? null,
    last_detail: item.last_detail ?? null,
    landing_page: item.landing_page ?? null,
    device_type: item.device_type ?? null,
    utm_source: item.utm_source ?? null,
    utm_medium: item.utm_medium ?? null,
    utm_campaign: item.utm_campaign ?? null,
    utm_content: item.utm_content ?? null,
    utm_term: item.utm_term ?? null,
    click_id: item.click_id ?? null,
    click_id_type: item.click_id_type ?? null,
    first_touch_at: toIsoOrNull(item.first_touch_at),
    days_to_purchase: item.days_to_purchase ?? null,
    payment_method: item.payment_method ?? null,
    payment_method_title: item.payment_method_title ?? null,
    customer_name: item.customer_name ?? null,
    customer_email: item.customer_email ?? null,
    customer_phone: cleanSpanishPhone(item.customer_phone),
    customer_dni: item.customer_dni ?? null,
    customer_address: item.customer_address ?? null,
    customer_city: item.customer_city ?? null,
    customer_postcode: item.customer_postcode ?? null,
    customer_ip: item.customer_ip ?? null,
    ordered_at: toIsoOrNull(item.ordered_at ?? item.date_created),
  }));

  const admin = createInsForgeAdminClient();
  const { data, error } = await admin.database.rpc("upsert_orders_batch", {
    p_store_id: storeId,
    p_orders: payload,
  });

  if (error) {
    return { processed: 0, error: error.message };
  }

  return { processed: Number(data ?? payload.length), error: null };
}
