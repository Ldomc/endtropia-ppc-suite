// Endtropia Hub — BackMarket SAV Sync (Isolated from Mirakl)

import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { BackMarketSavClient } from "./backmarketSavClient";
import {
  formatBackMarketSavDate,
  normalizeBackMarketCareFolder,
} from "./backmarketSavNormalizer";
import { persistNormalizedThread } from "./incidentSync";

const OVERLAP_MS = 5 * 60_000;

export async function buildBackMarketSavClient(storeId: string): Promise<BackMarketSavClient | null> {
  const admin = createInsForgeAdminClient();
  const [modRes, cfgRes, credRes] = await Promise.all([
    admin.database
      .from("store_modules")
      .select("enabled")
      .eq("store_id", storeId)
      .eq("module_key", "marketplace_backmarket")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_configs")
      .select("enabled, extra_settings")
      .eq("store_id", storeId)
      .eq("channel_key", "backmarket")
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", storeId)
      .eq("channel_key", "backmarket")
      .maybeSingle(),
  ]);

  const moduleEnabled = Boolean((modRes.data as { enabled?: boolean } | null)?.enabled);
  const cfg = cfgRes.data as { enabled?: boolean; extra_settings?: Record<string, unknown> } | null;
  const apiKey = (credRes.data as { api_key?: string | null } | null)?.api_key?.trim();
  if (!moduleEnabled || !cfg?.enabled || !apiKey) return null;

  const userAgent =
    typeof cfg.extra_settings?.user_agent === "string" ? cfg.extra_settings.user_agent.trim() : "";

  return new BackMarketSavClient({ apiKey, userAgent: userAgent || undefined });
}

export async function syncStoreBackMarketSav(
  storeId: string,
  options: { fullSync?: boolean } = {}
): Promise<{ checked: boolean; threadsSynced: number; errors: Array<{ channel: string; error: string }> }> {
  const client = await buildBackMarketSavClient(storeId);
  if (!client) return { checked: false, threadsSynced: 0, errors: [] };

  const admin = createInsForgeAdminClient();
  let lastModDate: string | undefined;
  if (!options.fullSync) {
    const { data: latestRow } = await admin.database
      .from("marketplace_threads")
      .select("last_message_at")
      .eq("store_id", storeId)
      .eq("channel_key", "backmarket")
      .not("external_thread_id", "like", "manual-%")
      .order("last_message_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const lastAt = (latestRow as { last_message_at?: string } | null)?.last_message_at;
    if (lastAt) {
      const parsed = Date.parse(lastAt);
      if (Number.isFinite(parsed)) {
        lastModDate = formatBackMarketSavDate(Math.max(0, parsed - OVERLAP_MS)) ?? undefined;
      }
    }
  }

  let threadsSynced = 0;
  try {
    const folders = await client.listCareFolders(lastModDate);
    for (const item of folders) {
      const detail = await client.getCareFolderDetails(item.id);
      const norm = normalizeBackMarketCareFolder(detail);
      if (await persistNormalizedThread(storeId, "backmarket", norm)) {
        threadsSynced += 1;
      }
    }
    return { checked: true, threadsSynced, errors: [] };
  } catch (err) {
    return {
      checked: true,
      threadsSynced,
      errors: [
        {
          channel: "backmarket",
          error: err instanceof Error ? err.message : "Error sincronizando BackMarket SAV",
        },
      ],
    };
  }
}
