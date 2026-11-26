// Endtropia Hub — Automated Marketplace Orders & Auto-Accept Cron Route Handler (Phase 6A)
// Triggered by n8n / Vercel Cron via header secret only (CRON_SECRET, timingSafeEqual)

import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { processStoreMarketplaceOrders } from "@/lib/marketplaces/orders/orderEngine";
import type { StoreOrdersRunResult } from "@/lib/marketplaces/orders/types";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function verifyCronSecret(request: NextRequest): boolean {
  const configuredSecret = (process.env.CRON_SECRET || process.env.CRON_API_KEY || "").trim();
  if (!configuredSecret) {
    return process.env.NODE_ENV !== "production";
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    if (safeEqual(authHeader.slice(7).trim(), configuredSecret)) return true;
  }

  const customHeader = request.headers.get("x-cron-secret");
  if (customHeader && safeEqual(customHeader.trim(), configuredSecret)) return true;

  return false;
}

async function handleProcessOrdersCron(request: NextRequest) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json(
      { error: "Unauthorized: Invalid or missing cron secret." },
      { status: 401 }
    );
  }

  const admin = createInsForgeAdminClient();
  const [storesRes, modulesRes] = await Promise.all([
    admin.database.from("stores").select("id").eq("active", true),
    admin.database
      .from("store_modules")
      .select("store_id")
      .eq("module_key", "order_auto_accept")
      .eq("enabled", true),
  ]);

  if (storesRes.error || modulesRes.error) {
    return NextResponse.json(
      { error: "Failed to query stores eligible for order_auto_accept." },
      { status: 500 }
    );
  }

  const activeStoreIds = new Set((storesRes.data as Array<{ id: string }> | null)?.map((s) => s.id) ?? []);
  const eligibleStoreIds = ((modulesRes.data as Array<{ store_id: string }> | null) ?? [])
    .map((m) => m.store_id)
    .filter((id) => activeStoreIds.has(id));

  const results: StoreOrdersRunResult[] = [];
  for (const storeId of eligibleStoreIds) {
    try {
      const res = await processStoreMarketplaceOrders({ storeId, admin });
      results.push(res);
    } catch (err) {
      results.push({
        ok: false,
        storeId,
        moduleEnabled: true,
        channels: [],
        error: err instanceof Error ? err.message : "Error inesperado procesando pedidos",
      });
    }
  }

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    total_eligible_stores: eligibleStoreIds.length,
    processed_stores: results.length,
    results,
  });
}

export async function GET(request: NextRequest) {
  return handleProcessOrdersCron(request);
}

export async function POST(request: NextRequest) {
  return handleProcessOrdersCron(request);
}
