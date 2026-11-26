// Endtropia Hub — Idealo CPC Click Tracker (/c/idealo/[storeSlug]/[productId])
// Instant HTTP 307 redirect with anti-Open-Redirect validation and forensic click logging via after()

import { after, NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import {
  buildSafeRedirectUrl,
  classifyRefererSource,
  detectDeviceType,
  hashClickIp,
  isLikelyBot,
} from "@/lib/marketplaces/idealo/clickTracker";
import { parseIdealoExtraSettings } from "@/lib/marketplaces/idealo/types";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ storeSlug: string; productId: string }>;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DEDUP_WINDOW_MS = 5 * 60 * 1000;
const BURST_WINDOW_MS = 10 * 60 * 1000;
const BURST_THRESHOLD = 5;

function extractClientIp(request: NextRequest): string | null {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || null;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { storeSlug, productId } = await context.params;
  const cleanSlug = storeSlug.trim().toLowerCase();
  const cleanProductId = productId.trim();

  if (!/^[a-z0-9-]+$/.test(cleanSlug) || !cleanProductId) {
    return NextResponse.json({ error: "Enlace inválido." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  const { data: store } = await admin.database
    .from("stores")
    .select("id, slug, domain, active")
    .eq("slug", cleanSlug)
    .eq("active", true)
    .maybeSingle();

  if (!store) {
    return NextResponse.json({ error: "Tienda no encontrada." }, { status: 404 });
  }

  const cols = "id, woo_product_id, sku, product_url, stock_quantity, regular_price, sale_price";
  const productQuery = UUID_REGEX.test(cleanProductId)
    ? admin.database.from("products").select(cols).eq("store_id", store.id).eq("id", cleanProductId).maybeSingle()
    : /^\d+$/.test(cleanProductId)
      ? admin.database
          .from("products")
          .select(cols)
          .eq("store_id", store.id)
          .eq("woo_product_id", Number(cleanProductId))
          .maybeSingle()
      : Promise.resolve({ data: null });

  const [productRes, integRes, cfgRes] = await Promise.all([
    productQuery,
    admin.database.from("store_integrations").select("woo_base_url").eq("store_id", store.id).maybeSingle(),
    admin.database
      .from("store_marketplace_configs")
      .select("extra_settings")
      .eq("store_id", store.id)
      .eq("channel_key", "idealo")
      .maybeSingle(),
  ]);

  const product = productRes.data;
  if (!product) {
    return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });
  }

  const extra = parseIdealoExtraSettings(cfgRes.data?.extra_settings);
  const wooBase = integRes.data?.woo_base_url?.replace(/\/+$/, "") || null;
  const rawTargetUrl = product.product_url || (wooBase ? `${wooBase}/?p=${product.woo_product_id}` : null);

  const safeTargetUrl = buildSafeRedirectUrl({
    productUrl: rawTargetUrl,
    allowedDomains: [store.domain, wooBase],
    utmSource: extra.utm_source,
    utmMedium: extra.utm_medium,
    utmCampaign: extra.utm_campaign,
    utmContent: product.sku || String(product.woo_product_id),
  });

  if (!safeTargetUrl) {
    return NextResponse.json({ error: "Destino de redirección no autorizado." }, { status: 404 });
  }

  const userAgent = request.headers.get("user-agent");
  const referer = request.headers.get("referer");
  const clientIp = extractClientIp(request);
  const isBot = isLikelyBot(userAgent, request.method);
  const refererSource = classifyRefererSource(referer);
  const deviceType = detectDeviceType(userAgent, isBot);
  const ipHash = hashClickIp(clientIp, process.env.AUTH_SESSION_SECRET || store.id);
  const stockAtClick = typeof product.stock_quantity === "number" ? product.stock_quantity : Number(product.stock_quantity) || 0;
  const saleNum = product.sale_price != null ? Number(product.sale_price) : null;
  const regNum = Number(product.regular_price) || 0;
  const priceAtClick = saleNum != null && saleNum > 0 && saleNum < regNum ? saleNum : regNum;

  // Non-blocking forensic persistence after sending HTTP 307 redirect
  after(async () => {
    try {
      let isDuplicate = false;
      let isSuspiciousBurst = false;

      if (!isBot && ipHash) {
        const nowMs = Date.now();
        const dedupSince = new Date(nowMs - DEDUP_WINDOW_MS).toISOString();
        const burstSince = new Date(nowMs - BURST_WINDOW_MS).toISOString();

        const [recentSameProd, recentAnyProd] = await Promise.all([
          admin.database
            .from("channel_clicks")
            .select("id")
            .eq("store_id", store.id)
            .eq("channel_key", "idealo")
            .eq("product_id", product.id)
            .eq("ip_hash", ipHash)
            .gte("clicked_at", dedupSince)
            .limit(1),
          admin.database
            .from("channel_clicks")
            .select("id")
            .eq("store_id", store.id)
            .eq("channel_key", "idealo")
            .eq("ip_hash", ipHash)
            .gte("clicked_at", burstSince)
            .limit(BURST_THRESHOLD),
        ]);

        isDuplicate = Array.isArray(recentSameProd.data) && recentSameProd.data.length > 0;
        isSuspiciousBurst = !isDuplicate && Array.isArray(recentAnyProd.data) && recentAnyProd.data.length >= BURST_THRESHOLD;
      }

      await admin.database.from("channel_clicks").insert({
        store_id: store.id,
        channel_key: "idealo",
        product_id: product.id,
        sku: product.sku || String(product.woo_product_id),
        cpc_eur: extra.cpc_eur,
        ip_hash: ipHash,
        user_agent: userAgent ? userAgent.slice(0, 256) : null,
        referer: referer ? referer.slice(0, 256) : null,
        referer_source: refererSource,
        device_type: deviceType,
        stock_at_click: stockAtClick,
        price_at_click: priceAtClick,
        is_bot: isBot,
        is_duplicate: isDuplicate,
        is_suspicious_burst: isSuspiciousBurst,
      });
    } catch (err) {
      console.error("[idealo-click-tracker] insert error:", err);
    }
  });

  return NextResponse.redirect(safeTargetUrl, {
    status: 307,
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
  });
}
