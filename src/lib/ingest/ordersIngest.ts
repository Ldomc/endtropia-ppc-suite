import { z } from "zod";

const emptyToNull = (value: unknown) => {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

const optionalString = z.preprocess(emptyToNull, z.string().trim().optional());

export const incomingOrderSchema = z
  .object({
    event: z.enum(["conversion_insert", "conversion_update", "backfill"]).optional(),
    client_slug: optionalString,
    order_id: z.coerce.number().int().positive(),
    user_id: z.preprocess(emptyToNull, z.coerce.number().int().optional()),
    customer_id: z.preprocess(emptyToNull, z.coerce.number().int().optional()),
    revenue: z.coerce.number().nonnegative().default(0),
    moneda: optionalString,
    currency: optionalString,
    estado: optionalString,
    status: optionalString,
    first_platform: optionalString,
    first_detail: optionalString,
    last_platform: optionalString,
    last_detail: optionalString,
    landing_page: optionalString,
    device_type: optionalString,
    utm_source: optionalString,
    utm_medium: optionalString,
    utm_campaign: optionalString,
    utm_content: optionalString,
    utm_term: optionalString,
    click_id: optionalString,
    click_id_type: optionalString,
    first_touch_at: optionalString,
    days_to_purchase: z.preprocess(emptyToNull, z.coerce.number().min(0).optional()),
    payment_method: optionalString,
    payment_method_title: optionalString,
    customer_name: optionalString,
    customer_email: optionalString,
    customer_phone: optionalString,
    customer_dni: optionalString,
    customer_address: optionalString,
    customer_city: optionalString,
    customer_postcode: optionalString,
    customer_ip: optionalString,
    date_created: optionalString,
    ordered_at: optionalString,
  })
  .passthrough();

export type IncomingOrderInput = z.infer<typeof incomingOrderSchema>;

export interface PersistedOrderRow {
  store_id: string;
  woo_order_id: number;
  woo_customer_id: number | null;
  revenue: number;
  currency: string;
  status: string;
  first_platform: string;
  first_detail: string | null;
  last_platform: string;
  last_detail: string | null;
  landing_page: string | null;
  device_type: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  click_id: string | null;
  click_id_type: string | null;
  first_touch_at: string | null;
  days_to_purchase: number;
  payment_method: string | null;
  payment_method_title: string | null;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  customer_dni: string | null;
  customer_address: string | null;
  customer_city: string | null;
  customer_postcode: string | null;
  customer_ip: string | null;
  ordered_at: string;
}

export function cleanSpanishPhone(raw?: string | null): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("34") && digits.length === 11) {
    return digits.slice(2);
  }
  return digits;
}

function parseIsoOrNull(raw?: string | null): string | null {
  if (!raw) return null;
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

export function buildOrderUpsertRow(
  storeId: string,
  incoming: IncomingOrderInput,
  existing: Partial<PersistedOrderRow> | null
): PersistedOrderRow {
  const isUpdate = incoming.event === "conversion_update";
  const status = (incoming.estado ?? incoming.status ?? existing?.status ?? "pending").toLowerCase();
  const currency = (incoming.moneda ?? incoming.currency ?? existing?.currency ?? "EUR").toUpperCase();

  // Preserve attribution on conversion_update and never clobber existing attribution with Directo.
  const firstPlatform = isUpdate
    ? existing?.first_platform ?? incoming.first_platform ?? "Directo"
    : incoming.first_platform ?? existing?.first_platform ?? "Directo";

  const lastPlatform = isUpdate
    ? existing?.last_platform ?? incoming.last_platform ?? firstPlatform
    : incoming.last_platform ?? existing?.last_platform ?? firstPlatform;

  const incomingOrderedAt = parseIsoOrNull(incoming.ordered_at ?? incoming.date_created);
  const incomingFirstTouch = parseIsoOrNull(incoming.first_touch_at);

  return {
    store_id: storeId,
    woo_order_id: incoming.order_id,
    woo_customer_id:
      incoming.user_id ?? incoming.customer_id ?? existing?.woo_customer_id ?? null,
    revenue: Number(incoming.revenue.toFixed(2)),
    currency,
    status,
    first_platform: firstPlatform,
    first_detail: isUpdate
      ? existing?.first_detail ?? null
      : incoming.first_detail ?? existing?.first_detail ?? null,
    last_platform: lastPlatform,
    last_detail: isUpdate
      ? existing?.last_detail ?? null
      : incoming.last_detail ?? existing?.last_detail ?? null,
    landing_page: isUpdate
      ? existing?.landing_page ?? null
      : incoming.landing_page ?? existing?.landing_page ?? null,
    device_type: isUpdate
      ? existing?.device_type ?? null
      : incoming.device_type ?? existing?.device_type ?? null,
    utm_source: isUpdate
      ? existing?.utm_source ?? null
      : incoming.utm_source ?? existing?.utm_source ?? null,
    utm_medium: isUpdate
      ? existing?.utm_medium ?? null
      : incoming.utm_medium ?? existing?.utm_medium ?? null,
    utm_campaign: isUpdate
      ? existing?.utm_campaign ?? null
      : incoming.utm_campaign ?? existing?.utm_campaign ?? null,
    utm_content: isUpdate
      ? existing?.utm_content ?? null
      : incoming.utm_content ?? existing?.utm_content ?? null,
    utm_term: isUpdate
      ? existing?.utm_term ?? null
      : incoming.utm_term ?? existing?.utm_term ?? null,
    click_id: isUpdate
      ? existing?.click_id ?? null
      : incoming.click_id ?? existing?.click_id ?? null,
    click_id_type: isUpdate
      ? existing?.click_id_type ?? null
      : incoming.click_id_type ?? existing?.click_id_type ?? null,
    first_touch_at: isUpdate
      ? existing?.first_touch_at ?? null
      : incomingFirstTouch ?? existing?.first_touch_at ?? null,
    days_to_purchase: isUpdate
      ? existing?.days_to_purchase ?? 0
      : incoming.days_to_purchase ?? existing?.days_to_purchase ?? 0,
    payment_method: incoming.payment_method ?? existing?.payment_method ?? null,
    payment_method_title:
      incoming.payment_method_title ?? existing?.payment_method_title ?? null,
    customer_name: incoming.customer_name ?? existing?.customer_name ?? null,
    customer_email:
      incoming.customer_email?.toLowerCase() ?? existing?.customer_email ?? null,
    customer_phone:
      cleanSpanishPhone(incoming.customer_phone) ?? existing?.customer_phone ?? null,
    customer_dni:
      incoming.customer_dni?.toUpperCase() ?? existing?.customer_dni ?? null,
    customer_address: incoming.customer_address ?? existing?.customer_address ?? null,
    customer_city: incoming.customer_city ?? existing?.customer_city ?? null,
    customer_postcode: incoming.customer_postcode ?? existing?.customer_postcode ?? null,
    customer_ip: incoming.customer_ip ?? existing?.customer_ip ?? null,
    ordered_at: existing?.ordered_at ?? incomingOrderedAt ?? new Date().toISOString(),
  };
}
