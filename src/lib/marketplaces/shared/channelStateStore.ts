// Endtropia Hub — Per-Channel Product Sync State Store (product_channel_states)
// Prevents cross-channel last_sync_error overwrites and prepares O(1) Catalog "Canales" column

export interface ChannelStateProductError {
  productId: string;
  reason: string;
}

export interface ProductChannelStateRow {
  store_id: string;
  product_id: string;
  channel_key: string;
  sync_status: "synced" | "omitted" | "error";
  last_sync_error: string | null;
  last_synced_at: string;
}

/** Pure row builder: deduplicates productIds and isolates status/reason per channel_key. */
export function buildChannelStateRows(params: {
  storeId: string;
  channelKey: string;
  exportedIds: string[];
  productErrors: ChannelStateProductError[];
  nowIso?: string;
}): ProductChannelStateRow[] {
  const { storeId, channelKey, exportedIds, productErrors, nowIso = new Date().toISOString() } = params;
  const byProduct = new Map<string, ProductChannelStateRow>();

  for (const productId of exportedIds) {
    if (!productId) continue;
    byProduct.set(productId, {
      store_id: storeId,
      product_id: productId,
      channel_key: channelKey,
      sync_status: "synced",
      last_sync_error: null,
      last_synced_at: nowIso,
    });
  }

  for (const err of productErrors) {
    if (!err.productId) continue;
    byProduct.set(err.productId, {
      store_id: storeId,
      product_id: err.productId,
      channel_key: channelKey,
      sync_status: "error",
      last_sync_error: err.reason.slice(0, 500),
      last_synced_at: nowIso,
    });
  }

  return Array.from(byProduct.values());
}

export interface AdminUpsertDb {
  database: {
    from: (table: string) => {
      upsert: (
        rows: Record<string, unknown>[],
        options?: { onConflict?: string }
      ) => PromiseLike<{ error: { message: string } | null }>;
    };
  };
}

export async function persistChannelSyncStates(params: {
  admin: AdminUpsertDb;
  storeId: string;
  channelKey: string;
  exportedIds: string[];
  productErrors: ChannelStateProductError[];
}): Promise<number> {
  const rows = buildChannelStateRows(params);
  for (let i = 0; i < rows.length; i += 250) {
    const batch = rows.slice(i, i + 250) as unknown as Record<string, unknown>[];
    const { error } = await params.admin.database
      .from("product_channel_states")
      .upsert(batch, { onConflict: "store_id,product_id,channel_key" });
    if (error) {
      console.error(`[channelStateStore:${params.channelKey}] upsert error:`, error.message);
    }
  }
  return rows.length;
}
