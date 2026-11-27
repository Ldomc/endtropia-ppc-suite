// Endtropia Hub — Shared Feed Context Loader & In-Stock pa_estado Condition Scanner
// Centralizes hash32 capability auth, fail-closed module gating, paginated product reads, reservations and categories

import { NextResponse } from "next/server";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import type { StoreCategoryNode } from "@/lib/marketplaces/mirakl/categoryTree";
import { parseCapabilityFeedFilename, safeTokenEqual } from "./feedParsing";

export { parseCapabilityFeedFilename, safeTokenEqual };

export interface FeedProductRow {
  id: string;
  woo_product_id: number;
  sku: string | null;
  ean: string | null;
  title: string;
  description: string | null;
  short_description: string | null;
  brand: string | null;
  product_url: string | null;
  image_url: string | null;
  gallery_urls: string[] | null;
  product_type: "simple" | "variable" | "variation";
  regular_price: number;
  sale_price: number | null;
  stock_quantity: number;
  stock_status: "instock" | "outofstock" | "onbackorder";
  status: "publish" | "draft" | "pending" | "private";
  attributes: Record<string, unknown>;
}

export interface FeedChannelOverrideRow {
  product_id: string;
  custom_title?: string | null;
  custom_price?: number | null;
  safety_stock?: number;
  publish_status?: "published" | "paused" | "excluded";
}

export interface LoadedStoreFeedContext {
  store: { id: string; slug: string; name: string; domain: string | null };
  configRow: Record<string, unknown>;
  storeBaseUrl: string | null;
  products: FeedProductRow[];
  overrides: Record<string, FeedChannelOverrideRow>;
  activeReservations: Record<string, number>;
  storeCategories: StoreCategoryNode[];
}

async function fetchStorePublishedProducts(
  admin: ReturnType<typeof createInsForgeAdminClient>,
  storeId: string
): Promise<FeedProductRow[]> {
  const PAGE_SIZE = 1000;
  const all: FeedProductRow[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await admin.database
      .from("products")
      .select(
        "id, woo_product_id, sku, ean, title, description, short_description, brand, product_url, image_url, gallery_urls, product_type, regular_price, sale_price, stock_quantity, stock_status, status, attributes"
      )
      .eq("store_id", storeId)
      .eq("status", "publish")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    const batch = (data as unknown as FeedProductRow[]) || [];
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return all;
}

export async function loadStoreFeedContext(params: {
  storeSlug: string;
  providedToken: string;
  channelKey: string;
  moduleKey: string;
  channelLabel: string;
}): Promise<{ ok: true; ctx: LoadedStoreFeedContext } | { ok: false; response: NextResponse }> {
  const { storeSlug, providedToken, channelKey, moduleKey, channelLabel } = params;
  if (!storeSlug || !/^[a-z0-9-]+$/.test(storeSlug) || !providedToken) {
    return { ok: false, response: NextResponse.json({ error: "Feed no autorizado." }, { status: 401 }) };
  }

  const admin = createInsForgeAdminClient();
  const { data: store } = await admin.database
    .from("stores")
    .select("id, slug, name, domain, active")
    .eq("slug", storeSlug)
    .eq("active", true)
    .maybeSingle();

  if (!store) {
    return { ok: false, response: NextResponse.json({ error: "Feed no autorizado." }, { status: 401 }) };
  }

  const [modRes, cfgRes, credRes, integRes] = await Promise.all([
    admin.database
      .from("store_modules")
      .select("enabled")
      .eq("store_id", store.id)
      .eq("module_key", moduleKey)
      .maybeSingle(),
    admin.database
      .from("store_marketplace_configs")
      .select("*")
      .eq("store_id", store.id)
      .eq("channel_key", channelKey)
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", store.id)
      .eq("channel_key", channelKey)
      .maybeSingle(),
    admin.database
      .from("store_integrations")
      .select("woo_base_url")
      .eq("store_id", store.id)
      .maybeSingle(),
  ]);

  const expectedToken = (credRes.data?.api_key || "").trim();
  if (!expectedToken || !safeTokenEqual(providedToken, expectedToken)) {
    return { ok: false, response: NextResponse.json({ error: "Feed no autorizado." }, { status: 401 }) };
  }

  if (!modRes.data?.enabled) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: `Módulo ${moduleKey} desactivado en /admin para esta tienda.` },
        { status: 404 }
      ),
    };
  }
  if (!cfgRes.data?.enabled) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: `Feed de ${channelLabel} pausado en /marketplaces (activa 'Feed activo' y guarda).` },
        { status: 404 }
      ),
    };
  }

  const [products, overridesRes, reservationsRes, categoriesRes] = await Promise.all([
    fetchStorePublishedProducts(admin, store.id),
    admin.database
      .from("product_channel_overrides")
      .select("product_id, custom_title, custom_price, safety_stock, publish_status")
      .eq("store_id", store.id)
      .eq("channel_key", channelKey),
    admin.database
      .from("stock_reservations")
      .select("product_id, quantity")
      .eq("store_id", store.id)
      .eq("status", "reserved")
      .gt("expires_at", new Date().toISOString()),
    admin.database.rpc("get_store_categories", { p_store_id: store.id }),
  ]);

  const overrides: Record<string, FeedChannelOverrideRow> = {};
  for (const row of (overridesRes.data as FeedChannelOverrideRow[] | null) || []) {
    overrides[row.product_id] = row;
  }

  const activeReservations: Record<string, number> = {};
  for (const row of (reservationsRes.data as Array<{ product_id: string; quantity: number }> | null) || []) {
    activeReservations[row.product_id] =
      (activeReservations[row.product_id] || 0) + (Number(row.quantity) || 0);
  }

  const storeBaseUrl =
    integRes.data?.woo_base_url || (store.domain ? `https://${store.domain}` : null);

  return {
    ok: true,
    ctx: {
      store: { id: store.id, slug: store.slug, name: store.name, domain: store.domain ?? null },
      configRow: cfgRes.data as Record<string, unknown>,
      storeBaseUrl,
      products,
      overrides,
      activeReservations,
      storeCategories: Array.isArray(categoriesRes.data)
        ? (categoriesRes.data as StoreCategoryNode[])
        : [],
    },
  };
}

export async function scanStoreConditions(
  storeId: string,
  channelKey: string
): Promise<{ detectedConditions: string[]; conditionAttribute: string }> {
  const insforge = await createInsForgeServerClient();
  const { data: config } = await insforge.database
    .from("store_marketplace_configs")
    .select("condition_attribute")
    .eq("store_id", storeId)
    .eq("channel_key", channelKey)
    .maybeSingle();

  const condAttr = config?.condition_attribute || "pa_estado";
  const discovered = new Set<string>();

  const PAGE_SIZE = 1000;
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data: products, error } = await insforge.database
      .from("products")
      .select("attributes")
      .eq("store_id", storeId)
      .gt("stock_quantity", 0)
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error || !products || !Array.isArray(products)) break;

    for (const prod of products) {
      const attrs = (prod.attributes as Record<string, unknown>) || {};
      const val = attrs[condAttr] ?? attrs.pa_estado;
      if (val != null) {
        const strVal = String(val).trim();
        if (strVal.length > 0) discovered.add(strVal);
      }
    }

    if (products.length < PAGE_SIZE) break;
  }

  return {
    detectedConditions: Array.from(discovered).sort((a, b) => a.localeCompare(b, "es")),
    conditionAttribute: condAttr,
  };
}
