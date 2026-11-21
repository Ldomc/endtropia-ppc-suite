// Endtropia Hub — Mirakl Offer Export & Upload Sync Route Handler
// Generates RFC 4180 offer CSV and uploads to Mirakl OF01 asynchronously

import { NextResponse, type NextRequest } from "next/server";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { MiraklMmpClient } from "@/lib/marketplaces/mirakl/client";
import {
  buildMiraklOfferCsv,
  type ChannelOverrideItem,
  type ProductCatalogItem,
} from "@/lib/marketplaces/mirakl/csvBuilder";
import { marketplaceConfigSchema } from "@/lib/marketplaces/mirakl/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const startTime = Date.now();
  const insforge = await createInsForgeServerClient();
  const admin = createInsForgeAdminClient();

  // 1. Fetch config and secret
  const [configRes, credRes] = await Promise.all([
    insforge.database
      .from("store_marketplace_configs")
      .select("*")
      .eq("store_id", storeId)
      .eq("channel_key", "pccomponentes")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", storeId)
      .eq("channel_key", "pccomponentes")
      .maybeSingle(),
  ]);

  if (!credRes.data?.api_key || credRes.data.api_key.trim().length === 0) {
    return NextResponse.json(
      { error: "Falta configurar la clave API de Mirakl para PcComponentes en Ajustes." },
      { status: 400 }
    );
  }

  const config = marketplaceConfigSchema.parse(configRes.data ?? {});
  const apiKey = credRes.data.api_key.trim();

  // 2. Fetch products, channel overrides, and active reservations
  const nowIso = new Date().toISOString();
  const [productsRes, overridesRes, reservationsRes] = await Promise.all([
    insforge.database
      .from("products")
      .select("id, woo_product_id, sku, ean, title, product_type, regular_price, sale_price, stock_quantity, stock_status, status, attributes")
      .eq("store_id", storeId)
      .limit(5000),
    insforge.database
      .from("product_channel_overrides")
      .select("product_id, custom_sku, custom_price, safety_stock, status")
      .eq("channel_key", "pccomponentes"),
    insforge.database
      .from("stock_reservations")
      .select("product_id, quantity")
      .eq("status", "reserved")
      .gt("expires_at", nowIso),
  ]);

  if (productsRes.error) {
    return NextResponse.json({ error: "No se pudieron cargar los productos." }, { status: 500 });
  }

  const products = (productsRes.data as unknown as ProductCatalogItem[]) || [];

  // Index overrides by product_id
  const overridesMap: Record<string, ChannelOverrideItem> = {};
  if (overridesRes.data) {
    for (const row of overridesRes.data as unknown as ChannelOverrideItem[]) {
      overridesMap[row.product_id] = row;
    }
  }

  // Aggregate active reservations by product_id
  const reservationsMap: Record<string, number> = {};
  if (reservationsRes.data) {
    for (const r of reservationsRes.data as Array<{ product_id: string; quantity: number }>) {
      reservationsMap[r.product_id] = (reservationsMap[r.product_id] || 0) + Number(r.quantity || 0);
    }
  }

  // 3. Build Mirakl Offer CSV
  const { csv, summary, rowCount } = buildMiraklOfferCsv({
    products,
    overrides: overridesMap,
    activeReservations: reservationsMap,
    config,
  });

  if (rowCount === 0) {
    return NextResponse.json(
      {
        error: "No se generaron ofertas válidas. Comprueba que los productos tengan EAN válido o desactiva la validación estricta de EAN.",
        summary,
      },
      { status: 400 }
    );
  }

  // 4. Upload to Mirakl MMP OF01
  const client = new MiraklMmpClient({
    apiKey,
    environment: config.environment,
    shopId: config.shop_id,
  });

  let importId: number;
  try {
    const uploadRes = await client.uploadOffersCsv(csv, "NORMAL");
    importId = uploadRes.import_id;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error desconocido al comunicar con Mirakl";
    await insforge.database
      .from("store_marketplace_configs")
      .update({
        last_sync_status: "failed",
        last_sync_summary: { error: msg, duration_ms: Date.now() - startTime },
        updated_at: new Date().toISOString(),
      })
      .eq("store_id", storeId)
      .eq("channel_key", "pccomponentes");

    return NextResponse.json({ error: msg }, { status: 502 });
  }

  // 5. Update sync state in database
  const durationMs = Date.now() - startTime;
  const syncSummary = {
    ...summary,
    import_id: importId,
    duration_ms: durationMs,
  };

  await insforge.database
    .from("store_marketplace_configs")
    .update({
      last_sync_at: new Date().toISOString(),
      last_sync_status: "running",
      last_sync_summary: syncSummary,
      updated_at: new Date().toISOString(),
    })
    .eq("store_id", storeId)
    .eq("channel_key", "pccomponentes");

  return NextResponse.json({
    ok: true,
    import_id: importId,
    summary: syncSummary,
  });
}
