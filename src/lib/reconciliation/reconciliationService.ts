// Endtropia Hub — RLS-Scoped Store Stock & Semantic Reconciliation Loader (Isla 6B)

import { createInsForgeServerClient } from "@/lib/insforge/server";
import { analyzeStoreReconciliation } from "./semanticAudit";
import type {
  ReconciliationOverrideInput,
  ReconciliationProductInput,
  ReconciliationReport,
  ReconciliationReservationInput,
} from "./types";

async function fetchStoreProductsForAudit(
  storeId: string
): Promise<ReconciliationProductInput[]> {
  const insforge = await createInsForgeServerClient();
  const PAGE_SIZE = 1000;
  const all: ReconciliationProductInput[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await insforge.database
      .from("products")
      .select(
        "id, woo_product_id, sku, ean, title, condition, product_type, regular_price, stock_quantity, stock_status, status, sync_status, last_sync_error, attributes"
      )
      .eq("store_id", storeId)
      .eq("status", "publish")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw new Error(error.message);
    const batch = (data as unknown as ReconciliationProductInput[]) || [];
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }

  return all;
}

export async function runStoreStockReconciliation(storeId: string): Promise<ReconciliationReport> {
  const insforge = await createInsForgeServerClient();

  const modRes = await insforge.database
    .from("store_modules")
    .select("enabled")
    .eq("store_id", storeId)
    .eq("module_key", "stock_reconciliation")
    .maybeSingle();

  const moduleEnabled = modRes.data ? Boolean(modRes.data.enabled) : true;
  if (!moduleEnabled) {
    return analyzeStoreReconciliation({
      storeId,
      moduleEnabled: false,
      products: [],
      overrides: [],
      reservations: [],
    });
  }

  const [products, overridesRes, reservationsRes] = await Promise.all([
    fetchStoreProductsForAudit(storeId),
    insforge.database
      .from("product_channel_overrides")
      .select("product_id, channel_key, custom_title, safety_stock, publish_status, sync_status, last_sync_error")
      .eq("store_id", storeId),
    insforge.database
      .from("stock_reservations")
      .select("id, product_id, channel_key, quantity, order_reference, status, expires_at, created_at")
      .eq("store_id", storeId)
      .eq("status", "reserved")
      .order("expires_at", { ascending: true }),
  ]);

  return analyzeStoreReconciliation({
    storeId,
    moduleEnabled: true,
    products,
    overrides: (overridesRes.data as unknown as ReconciliationOverrideInput[]) || [],
    reservations: (reservationsRes.data as unknown as ReconciliationReservationInput[]) || [],
  });
}
