// Endtropia Hub — Order Auto-Acceptance Configuration Schema & Helpers (Phase 6A)
// Persisted in store_modules.settings (module_key = 'order_auto_accept'); strict opt-in per active channel

import { z } from "zod";

export const wooInitialStatusSchema = z.enum(["processing", "on-hold"]);
export type WooInitialStatus = z.infer<typeof wooInitialStatusSchema>;

export const orderChannelRuleSchema = z.object({
  auto_accept: z.boolean().default(false),
  inject_woo: z.boolean().default(false),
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

export function parseOrderAutoAcceptSettings(raw: unknown): OrderAutoAcceptSettings {
  const parsed = orderAutoAcceptSettingsSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : orderAutoAcceptSettingsSchema.parse({});
}

/**
 * Strict opt-in default: newly activated channels start with auto_accept=false & inject_woo=false
 * until explicitly enabled by the store for safe progressive rollout.
 */
export function getChannelOrderRule(
  settings: OrderAutoAcceptSettings,
  channelKey: string
): OrderChannelRule {
  const found = settings.channels[channelKey];
  if (found) return found;
  return { auto_accept: false, inject_woo: false };
}
