// Endtropia Hub — Multi-Channel Incident Dispatcher (Mirakl + BackMarket SAV)

import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { assertSafeExternalUrl } from "@/lib/stores/urlSafety";
import { buildBackMarketSavClient, syncStoreBackMarketSav } from "./backmarketSync";
import { getStoreThreadDetail } from "./incidentService";
import {
  buildMiraklClientForChannel,
  isIncidentCenterEnabled,
  syncStoreMiraklInbox,
} from "./incidentSync";

export async function syncStoreAllIncidentChannels(
  storeId: string,
  options: { fullSync?: boolean; target?: "all" | "mirakl" | "backmarket" } = {}
): Promise<{
  channelsChecked: number;
  threadsSynced: number;
  miraklThreads: number;
  backmarketThreads: number;
  errors: Array<{ channel: string; error: string }>;
}> {
  if (!(await isIncidentCenterEnabled(storeId))) {
    return {
      channelsChecked: 0,
      threadsSynced: 0,
      miraklThreads: 0,
      backmarketThreads: 0,
      errors: [],
    };
  }
  const target = options.target ?? "all";
  let channelsChecked = 0;
  let miraklThreads = 0;
  let backmarketThreads = 0;
  const errors: Array<{ channel: string; error: string }> = [];

  if (target === "all" || target === "mirakl") {
    const mRes = await syncStoreMiraklInbox(storeId, options);
    channelsChecked += mRes.channelsChecked;
    miraklThreads = mRes.threadsSynced;
    errors.push(...mRes.errors);
  }

  if (target === "all" || target === "backmarket") {
    const bRes = await syncStoreBackMarketSav(storeId, options);
    if (bRes.checked) channelsChecked += 1;
    backmarketThreads = bRes.threadsSynced;
    errors.push(...bRes.errors);
  }

  return {
    channelsChecked,
    threadsSynced: miraklThreads + backmarketThreads,
    miraklThreads,
    backmarketThreads,
    errors,
  };
}

export async function syncAllActiveIncidentStores(): Promise<
  Array<{
    storeId: string;
    channelsChecked: number;
    threadsSynced: number;
    miraklThreads: number;
    backmarketThreads: number;
    errors: Array<{ channel: string; error: string }>;
  }>
> {
  const admin = createInsForgeAdminClient();
  const [storesRes, modulesRes] = await Promise.all([
    admin.database.from("stores").select("id").eq("active", true),
    admin.database
      .from("store_modules")
      .select("store_id")
      .eq("module_key", "incident_center")
      .eq("enabled", true),
  ]);

  if (storesRes.error || modulesRes.error) {
    throw new Error("No se pudieron consultar las tiendas habilitadas para incidencias.");
  }

  const activeStoreIds = new Set(
    ((storesRes.data ?? []) as Array<{ id: string }>).map((s) => s.id)
  );
  const eligibleIds = ((modulesRes.data ?? []) as Array<{ store_id: string }>)
    .map((m) => m.store_id)
    .filter((id) => activeStoreIds.has(id));

  const results = [];
  for (const storeId of eligibleIds) {
    try {
      const summary = await syncStoreAllIncidentChannels(storeId);
      results.push({ storeId, ...summary });
    } catch (err) {
      results.push({
        storeId,
        channelsChecked: 0,
        threadsSynced: 0,
        miraklThreads: 0,
        backmarketThreads: 0,
        errors: [
          {
            channel: "store",
            error: err instanceof Error ? err.message : "Error inesperado sincronizando bandeja",
          },
        ],
      });
    }
  }
  return results;
}

export async function downloadIncidentAttachment(params: {
  storeId: string;
  threadId: string;
  attachmentId: string;
}): Promise<{ buffer: ArrayBuffer; contentType: string; contentDisposition: string | null; fileName: string } | null> {
  const detail = await getStoreThreadDetail(params.storeId, params.threadId);
  if (!detail) return null;

  const matched = detail.messages
    .flatMap((m) => m.attachments ?? [])
    .find((a) => a.id === params.attachmentId);
  if (!matched) return null;

  const fileName = (matched.name || `adjunto-${params.attachmentId}`).replace(/["\r\n/\\]/g, "_");

  if (detail.thread.channel_key === "backmarket" && matched.url) {
    const safeUrl = await assertSafeExternalUrl(matched.url);
    if (!safeUrl.ok) throw new Error(safeUrl.error);
    const bmClient = await buildBackMarketSavClient(params.storeId);
    if (!bmClient) return null;
    const host = safeUrl.url.hostname.toLowerCase();
    const sendAuth =
      host === "backmarket.fr" ||
      host.endsWith(".backmarket.fr") ||
      host.endsWith(".backmarket.com");
    const file = await bmClient.downloadAttachmentUrl(safeUrl.url.toString(), sendAuth);
    return { ...file, fileName };
  }

  const miraklClient = await buildMiraklClientForChannel(params.storeId, detail.thread.channel_key);
  if (!miraklClient) return null;

  const file = await miraklClient.downloadAttachment(params.attachmentId);
  return { ...file, fileName };
}
