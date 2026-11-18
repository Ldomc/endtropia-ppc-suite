import { z } from "zod";

const emptyToNull = (value: unknown) => {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

const boundedString = (max: number) =>
  z.preprocess(emptyToNull, z.string().trim().max(max).optional());

export const incomingOrderSchema = z.object({
  event: z.enum(["conversion_insert", "conversion_update", "backfill"]).optional(),
  client_slug: boundedString(64),
  order_id: z.coerce.number().int().positive().max(2_147_483_647),
  user_id: z.preprocess(emptyToNull, z.coerce.number().int().min(0).max(2_147_483_647).optional()),
  customer_id: z.preprocess(emptyToNull, z.coerce.number().int().min(0).max(2_147_483_647).optional()),
  revenue: z.preprocess(emptyToNull, z.coerce.number().nonnegative().max(9_999_999_999.99).optional()),
  moneda: boundedString(8),
  currency: boundedString(8),
  estado: boundedString(40),
  status: boundedString(40),
  first_platform: boundedString(80),
  first_detail: boundedString(180),
  last_platform: boundedString(80),
  last_detail: boundedString(180),
  landing_page: boundedString(260),
  device_type: boundedString(32),
  utm_source: boundedString(128),
  utm_medium: boundedString(128),
  utm_campaign: boundedString(128),
  utm_content: boundedString(128),
  utm_term: boundedString(128),
  click_id: boundedString(160),
  click_id_type: boundedString(32),
  first_touch_at: boundedString(64),
  days_to_purchase: z.preprocess(emptyToNull, z.coerce.number().min(0).max(99_999.9).optional()),
  payment_method: boundedString(80),
  payment_method_title: boundedString(120),
  customer_name: boundedString(160),
  customer_email: boundedString(180),
  customer_phone: boundedString(40),
  customer_dni: boundedString(40),
  customer_address: boundedString(260),
  customer_city: boundedString(120),
  customer_postcode: boundedString(24),
  customer_ip: boundedString(64),
  custom_fields: z.record(z.unknown()).optional().default({}),
  date_created: boundedString(64),
  ordered_at: boundedString(64),
});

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
  custom_fields?: Record<string, unknown>;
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
    revenue: Number((incoming.revenue ?? existing?.revenue ?? 0).toFixed(2)),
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
    custom_fields: incoming.custom_fields ?? existing?.custom_fields ?? {},
    ordered_at: existing?.ordered_at ?? incomingOrderedAt ?? new Date().toISOString(),
  };
}
