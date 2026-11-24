// Endtropia Hub — Product Ingest Validation & Normalization
// Handles incoming product webhooks from WooCommerce connectors

import { z } from "zod";
import { sanitizeCatalogItem, type RawWooCatalogItem, type SanitizedProductPayload } from "../catalog/productMappers.ts";

export const rawWooCategorySchema = z.object({
  id: z.coerce.number().int(),
  name: z.string().default(""),
  slug: z.string().default(""),
  parent: z.coerce.number().int().optional(),
});

export const incomingProductSchema = z.object({
  woo_product_id: z.coerce.number().int().positive(),
  parent_id: z.coerce.number().int().positive().nullable().optional(),
  product_type: z.string().optional().default("simple"),
  sku: z.string().nullable().optional(),
  ean: z.string().nullable().optional(),
  title: z.string().optional().default(""),
  slug: z.string().nullable().optional(),
  product_url: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  short_description: z.string().nullable().optional(),
  brand: z.string().nullable().optional(),
  condition: z.string().optional().default("new"),
  regular_price: z.coerce.number().optional().default(0),
  sale_price: z.coerce.number().nullable().optional(),
  stock_quantity: z.coerce.number().optional().default(0),
  stock_status: z.string().optional().default("instock"),
  status: z.string().optional().default("publish"),
  vat_type: z.string().optional().default("standard"),
  image_url: z.string().nullable().optional(),
  gallery_urls: z.array(z.string()).optional().default([]),
  categories: z.array(rawWooCategorySchema).optional().default([]),
  channel_eans: z.record(z.string(), z.string()).optional().default({}),
  attributes: z.record(z.string(), z.unknown()).optional().default({}),
  client_slug: z.string().optional(),
});

export type IncomingProductInput = z.infer<typeof incomingProductSchema>;

export function normalizeProductsPayload(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object") {
    if ("products" in raw && Array.isArray(raw.products)) {
      return raw.products;
    }
    return [raw];
  }
  return [];
}

export function parseAndSanitizeIncomingProducts(rawItems: unknown[]): {
  success: boolean;
  products: SanitizedProductPayload[];
  clientSlug?: string;
  error?: string;
} {
  const sanitizedList: SanitizedProductPayload[] = [];
  let detectedSlug: string | undefined;

  for (const item of rawItems) {
    const parseRes = incomingProductSchema.safeParse(item);
    if (!parseRes.success) {
      return {
        success: false,
        products: [],
        error: `Error de validación en producto: ${parseRes.error.issues[0]?.message || "formato inválido"}`,
      };
    }

    const validData = parseRes.data;
    if (validData.client_slug && !detectedSlug) {
      detectedSlug = validData.client_slug.toLowerCase().trim();
    }

    const sanitized = sanitizeCatalogItem(validData as RawWooCatalogItem);
    sanitizedList.push(sanitized);
  }

  return {
    success: true,
    products: sanitizedList,
    clientSlug: detectedSlug,
  };
}
