// Endtropia Hub — Order Auto-Acceptance Configuration Schema & Helpers (Phase 6A)
// Persisted in store_modules.settings (module_key = 'order_auto_accept'); zero extra tables required

import { z } from "zod";

export const wooInitialStatusSchema = z.enum(["processing", "on-hold"]);
export type WooInitialStatus = z.infer<typeof wooInitialStatusSchema>;

export const orderChannelRuleSchema = z.object({
  auto_accept: z.boolean().default(true),
  inject_woo: z.boolean().default(true),
});
export type OrderChannelRule = z.infer<typeof orderChannelRuleSchema>;

export const orderAutoAcceptSettingsSchema = z.object({
  reservation_ttl_minutes: z.coerce.number().int().min(15).max(1440).default(120),
  safety_stock_buffer: z.coerce.number().int().min(0).max(100).default(0),
  lookback_hours: z.coerce.number().int().min(6).max(168).default(48),
  woo_initial_status: wooInitialStatusSchema.default("processing"),
  channels: z.record(z.string(), orderChannelRuleSchema).default({}),
});
export type OrderAutoAcceptSettings = z.infer<typeof orderAutoAcceptSettingsSchema>;

export const ORDER_SUPPORTED_CHANNELS: Array<{ key: string; label: string; family: string }> = [
  { key: "pccomponentes", label: "PcComponentes", family: "Mirakl OR11/OR21" },
  { key: "mediamarkt", label: "MediaMarkt", family: "Mirakl OR11/OR21" },
  { key: "kuantokusta", label: "KuantoKusta", family: "KuantoKusta KMS" },
  { key: "worten", label: "Worten", family: "Mirakl OR11/OR21" },
];

export function parseOrderAutoAcceptSettings(raw: unknown): OrderAutoAcceptSettings {
  const parsed = orderAutoAcceptSettingsSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : orderAutoAcceptSettingsSchema.parse({});
}

export function getChannelOrderRule(
  settings: OrderAutoAcceptSettings,
  channelKey: string
): OrderChannelRule {
  const found = settings.channels[channelKey];
  if (found) return found;
  return { auto_accept: true, inject_woo: true };
}
