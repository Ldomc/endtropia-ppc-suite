// Endtropia Hub — Product Channel Overrides Domain Logic (Isla 5B-4)
// Validation, normalization, default detection, stock preview and channel ordering

import { z } from "zod";
import {
  getChannelCatalogEntry,
  getImplementedChannels,
  type ChannelCatalogEntry,
  type ChannelFamily,
} from "./channelCatalog.ts";

export const publishStatusSchema = z.enum(["published", "paused", "excluded"]);
export type PublishStatus = z.infer<typeof publishStatusSchema>;

export interface ProductOverrideValues {
  custom_title: string | null;
  custom_price: number | null;
  safety_stock: number;
  publish_status: PublishStatus;
}

export interface ProductOverrideRecord extends ProductOverrideValues {
  channel_key: string;
  sync_status: "synced" | "pending" | "error";
  last_sync_error: string | null;
  last_synced_at: string | null;
  updated_at: string | null;
}

export interface ChannelOverrideMeta {
  channel_key: string;
  module_enabled: boolean;
  config_enabled: boolean;
}

export const DEFAULT_OVERRIDE_VALUES: ProductOverrideValues = {
  custom_title: null,
  custom_price: null,
  safety_stock: 0,
  publish_status: "published",
};

export function isImplementedChannelKey(channelKey: string): boolean {
  const entry = getChannelCatalogEntry(channelKey);
  return Boolean(entry?.implementedInHub);
}

/** Mirakl OF01 offer CSV does not transmit product titles; XML/API channels do. */
export function channelSupportsCustomTitle(family: ChannelFamily): boolean {
  return family !== "mirakl";
}

const optionalTitleSchema = z.preprocess((raw) => {
  if (raw == null) return null;
  if (typeof raw !== "string") return raw;
  const trimmed = raw.trim();
  return trimmed.length === 0 ? null : trimmed;
}, z.string().max(250, "El título personalizado no puede superar 250 caracteres.").nullable());

const optionalPriceSchema = z.preprocess((raw) => {
  if (raw == null) return null;
  if (typeof raw === "string") {
    const cleaned = raw.trim().replace(",", ".");
    if (cleaned.length === 0) return null;
    return Number(cleaned);
  }
  return raw;
}, z.number({ invalid_type_error: "El precio debe ser un número válido." }).finite().positive("El precio personalizado debe ser mayor que 0 €.").max(999999.99, "Precio fuera de rango.").nullable());

const safetyStockSchema = z.preprocess((raw) => {
  if (raw == null || raw === "") return 0;
  if (typeof raw === "string") return Number(raw.trim());
  return raw;
}, z.number({ invalid_type_error: "El stock de seguridad debe ser un entero." }).int("El stock de seguridad debe ser un número entero.").min(0, "El stock de seguridad no puede ser negativo.").max(99999, "Stock de seguridad fuera de rango."));

export const productOverrideInputSchema = z
  .object({
    channel_key: z
      .string()
      .trim()
      .refine((key) => isImplementedChannelKey(key), {
        message: "Canal de marketplace no implementado.",
      }),
    custom_title: optionalTitleSchema.optional().default(null),
    custom_price: optionalPriceSchema.optional().default(null),
    safety_stock: safetyStockSchema.optional().default(0),
    publish_status: publishStatusSchema.optional().default("published"),
  })
  .transform((val) => {
    const entry = getChannelCatalogEntry(val.channel_key);
    const supportsTitle = entry ? channelSupportsCustomTitle(entry.family) : false;
    const roundedPrice =
      val.custom_price != null ? Math.round(val.custom_price * 100) / 100 : null;
    return {
      channel_key: val.channel_key,
      custom_title: supportsTitle ? val.custom_title : null,
      custom_price: roundedPrice,
      safety_stock: val.safety_stock,
      publish_status: val.publish_status,
    };
  });

export type ProductOverrideInput = z.infer<typeof productOverrideInputSchema>;

/** True when every field matches inherited PIM defaults (row can be cleanly deleted). */
export function isDefaultOverride(values: ProductOverrideValues): boolean {
  return (
    values.custom_title === null &&
    values.custom_price === null &&
    values.safety_stock === 0 &&
    values.publish_status === "published"
  );
}

/** Computes net stock that a channel feed/CSV will emit after reservations, safety buffer and pause/exclude. */
export function computeEffectiveChannelStock(
  stockQuantity: number,
  activeReservations: number,
  safetyStock: number,
  publishStatus: PublishStatus
): number {
  if (publishStatus === "paused" || publishStatus === "excluded") return 0;
  const base = Math.max(0, Math.trunc(Number(stockQuantity) || 0));
  const reserved = Math.max(0, Math.trunc(Number(activeReservations) || 0));
  const safety = Math.max(0, Math.trunc(Number(safetyStock) || 0));
  return Math.max(0, base - reserved - safety);
}

function channelActivationRank(meta: ChannelOverrideMeta | undefined): number {
  if (!meta) return 2;
  if (meta.module_enabled && meta.config_enabled) return 0;
  if (meta.module_enabled) return 1;
  return 2;
}

/** Orders implemented channels: active in store first, then module-enabled/paused, then inactive. */
export function sortChannelsForProductTab(
  metaByKey: Record<string, ChannelOverrideMeta>,
  channels: ChannelCatalogEntry[] = getImplementedChannels()
): ChannelCatalogEntry[] {
  return [...channels].sort(
    (a, b) => channelActivationRank(metaByKey[a.key]) - channelActivationRank(metaByKey[b.key])
  );
}
