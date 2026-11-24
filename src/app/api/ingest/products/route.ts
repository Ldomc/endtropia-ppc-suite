// Endtropia Hub — Product Ingest Webhook Route Handler
// Receives real-time product/stock push events from WooCommerce connectors

import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { normalizeProductsPayload, parseAndSanitizeIncomingProducts } from "@/lib/ingest/productsIngest";

const MAX_BODY_BYTES = 512 * 1024;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function extractSecret(request: NextRequest): string | null {
  const feedHeader = request.headers.get("x-feed-secret")?.trim();
  if (feedHeader) return feedHeader;
  const webhookHeader = request.headers.get("x-webhook-secret")?.trim();
  if (webhookHeader) return webhookHeader;
  const auth = request.headers.get("authorization");
  if (auth?.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim() || null;
  }
  return null;
}

function safeEqual(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a, "utf8").digest();
  const hashB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(hashA, hashB);
}

export async function POST(request: NextRequest) {
  // Loop-avoidance: Ignore updates dispatched by Hub itself
  const syncOrigin = request.headers.get("x-sync-origin")?.trim().toLowerCase();
  if (syncOrigin === "hub" || syncOrigin === "endtropia") {
    return NextResponse.json({ ok: true, ignored: true, reason: "loop_avoidance" });
  }

  const providedSecret = extractSecret(request);
  if (!providedSecret) {
    return NextResponse.json({ error: "Unauthorized: secret missing." }, { status: 401 });
  }

  const rawText = await request.text().catch(() => null);
  if (!rawText || Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Invalid or oversized payload." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const rawItems = normalizeProductsPayload(body);
  if (rawItems.length === 0 || rawItems.length > 250) {
    return NextResponse.json(
      { error: "Payload must include between 1 and 250 products." },
      { status: 400 }
    );
  }

  const { success, products, clientSlug, error: parseError } = parseAndSanitizeIncomingProducts(rawItems);
  if (!success || products.length === 0) {
    return NextResponse.json({ error: parseError || "Invalid products format." }, { status: 400 });
  }

  const headerSlug = request.headers.get("x-store-slug")?.trim().toLowerCase();
  const targetSlug = headerSlug || clientSlug;

  if (!targetSlug || !SLUG_REGEX.test(targetSlug)) {
    return NextResponse.json(
      { error: "Product payload or x-store-slug header must specify a valid store slug." },
      { status: 400 }
    );
  }

  const admin = createInsForgeAdminClient();
  const { data: storeRow } = await admin.database
    .from("stores")
    .select("id, slug, name, active")
    .eq("slug", targetSlug)
    .maybeSingle();

  if (!storeRow || !storeRow.active) {
    return NextResponse.json({ error: "Store not found or inactive." }, { status: 404 });
  }

  const { data: integration } = await admin.database
    .from("store_integrations")
    .select("woo_feed_secret, webhook_secret")
    .eq("store_id", storeRow.id)
    .maybeSingle();

  const validSecrets = [integration?.woo_feed_secret, integration?.webhook_secret].filter(
    (s): s is string => Boolean(s && s.length > 0)
  );

  const isAuthorized = validSecrets.some((secret) => safeEqual(providedSecret, secret));
  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized: invalid secret." }, { status: 401 });
  }

  // Call batch upsert RPC
  const rpcRes = await admin.database.rpc("upsert_products_batch", {
    p_store_id: storeRow.id,
    p_products: products,
  });

  if (rpcRes.error) {
    console.error("[ingest/products] RPC error:", rpcRes.error.message);
    return NextResponse.json(
      { error: "Database error while upserting products.", details: rpcRes.error.message },
      { status: 500 }
    );
  }

  const counts = rpcRes.data as { inserted?: number; updated?: number; unchanged?: number } | null;

  return NextResponse.json({
    ok: true,
    total: products.length,
    inserted: counts?.inserted ?? 0,
    updated: counts?.updated ?? 0,
    unchanged: counts?.unchanged ?? 0,
  });
}
