// Endtropia Hub — Mirakl Inbox Sync & Client Resolver (Fase 7, Server-Only)

import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { resolveMiraklEffectiveBaseUrl } from "@/lib/marketplaces/mirakl/platformDiscovery";
import type { MiraklEnvironment } from "@/lib/marketplaces/mirakl/types";
import { getMiraklChannel, isMiraklChannelKey, type MiraklChannelKey } from "@/lib/marketplaces/registry";
import { MiraklInboxClient } from "./miraklInboxClient";
import { normalizeMiraklThread, type NormalizedThreadPayload } from "./types";

interface MiraklConfigRow {
  channel_key: string;
  enabled: boolean;
  environment: MiraklEnvironment;
  shop_id: string | null;
  extra_settings: Record<string, unknown> | null;
}

const INCREMENTAL_OVERLAP_MS = 5 * 60_000;

export async function isIncidentCenterEnabled(storeId: string): Promise<boolean> {
  const admin = createInsForgeAdminClient();
  const { data } = await admin.database
    .from("store_modules")
    .select("enabled")
    .eq("store_id", storeId)
    .eq("module_key", "incident_center")
    .maybeSingle();

  return Boolean((data as { enabled?: boolean } | null)?.enabled);
}

export async function buildMiraklClientForChannel(
  storeId: string,
  channelKey: string
): Promise<MiraklInboxClient | null> {
  if (!isMiraklChannelKey(channelKey)) return null;
  const admin = createInsForgeAdminClient();
  const [{ data: cfg }, { data: cred }] = await Promise.all([
    admin.database
      .from("store_marketplace_configs")
      .select("channel_key, enabled, environment, shop_id, extra_settings")
      .eq("store_id", storeId)
      .eq("channel_key", channelKey)
      .maybeSingle(),
    admin.database
      .from("store_marketplace_credentials")
      .select("api_key")
      .eq("store_id", storeId)
      .eq("channel_key", channelKey)
      .maybeSingle(),
  ]);

  const configRow = cfg as MiraklConfigRow | null;
  const apiKey = (cred as { api_key?: string | null } | null)?.api_key?.trim();
  if (!configRow?.enabled || !apiKey) return null;

  const extra = configRow.extra_settings ?? {};
  const environment = configRow.environment ?? "prod";
  const hasModernUrl = Boolean(extra.prod_api_url || extra.test_api_url || extra.custom_api_url);
  const legacyUrl = typeof extra.api_base_url === "string" ? extra.api_base_url.trim() : undefined;
  const baseUrlOverride = resolveMiraklEffectiveBaseUrl(
    channelKey as MiraklChannelKey,
    environment,
    hasModernUrl ? extra : legacyUrl
  );

  return new MiraklInboxClient({
    apiKey,
    channelKey: channelKey as MiraklChannelKey,
    environment,
    baseUrlOverride,
    shopId: configRow.shop_id,
  });
}

async function resolveChannelUpdatedSince(
  storeId: string,
  channelKey: string
): Promise<string | undefined> {
  const admin = createInsForgeAdminClient();
  const { data } = await admin.database
    .from("marketplace_threads")
    .select("last_message_at")
    .eq("store_id", storeId)
    .eq("channel_key", channelKey)
    .not("external_thread_id", "like", "manual-%")
    .order("last_message_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const lastAt = (data as { last_message_at?: string } | null)?.last_message_at;
  if (!lastAt) return undefined;
  const parsed = Date.parse(lastAt);
  if (!Number.isFinite(parsed)) return undefined;
  return new Date(Math.max(0, parsed - INCREMENTAL_OVERLAP_MS)).toISOString();
}

export async function persistNormalizedThread(
  storeId: string,
  channelKey: string,
  norm: NormalizedThreadPayload
): Promise<boolean> {
  const admin = createInsForgeAdminClient();
  const { data: upserted, error: threadErr } = await admin.database
    .from("marketplace_threads")
    .upsert(
      {
        store_id: storeId,
        channel_key: channelKey,
        external_thread_id: norm.external_thread_id,
        entity_type: norm.entity_type,
        external_order_id: norm.external_order_id,
        ...(norm.order_line_id ? { order_line_id: norm.order_line_id } : {}),
        subject: norm.subject,
        customer_name: norm.customer_name,
        status: norm.status,
        is_incident: norm.is_incident,
        reply_needed_since: norm.reply_needed_since,
        last_message_at: norm.last_message_at,
        last_message_preview: norm.last_message_preview,
        unread_count: norm.unread_count,
        participants: norm.participants,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,channel_key,external_thread_id" }
    )
    .select("id")
    .single();

  if (threadErr || !upserted) return false;
  const threadUuid = (upserted as { id: string }).id;

  if (norm.messages.length > 0) {
    await admin.database.from("marketplace_messages").upsert(
      norm.messages.map((m) => ({
        store_id: storeId,
        thread_id: threadUuid,
        external_message_id: m.external_message_id,
        sender_type: m.sender_type,
        sender_name: m.sender_name,
        body: m.body,
        sent_at: m.sent_at,
        attachments: m.attachments,
      })),
      { onConflict: "thread_id,external_message_id" }
    );
  }
  return true;
}

export async function syncStoreMiraklInbox(
  storeId: string,
  options: { fullSync?: boolean } = {}
): Promise<{
  channelsChecked: number;
  threadsSynced: number;
  errors: Array<{ channel: string; error: string }>;
}> {
  if (!(await isIncidentCenterEnabled(storeId))) {
    return { channelsChecked: 0, threadsSynced: 0, errors: [] };
  }
  const admin = createInsForgeAdminClient();
  const [{ data: modules }, { data: configs }] = await Promise.all([
    admin.database
      .from("store_modules")
      .select("module_key, enabled")
      .eq("store_id", storeId)
      .eq("enabled", true),
    admin.database
      .from("store_marketplace_configs")
      .select("channel_key, enabled")
      .eq("store_id", storeId)
      .eq("enabled", true),
  ]);

  const enabledModules = new Set(
    ((modules ?? []) as Array<{ module_key: string }>).map((m) => m.module_key)
  );
  const activeMiraklChannels = ((configs ?? []) as Array<{ channel_key: string }>)
    .map((c) => c.channel_key)
    .filter((key) => {
      if (!isMiraklChannelKey(key)) return false;
      const meta = getMiraklChannel(key);
      return Boolean(meta && meta.moduleKeys.some((k) => enabledModules.has(k)));
    });

  let threadsSynced = 0;
  const errors: Array<{ channel: string; error: string }> = [];

  for (const channelKey of activeMiraklChannels) {
    try {
      const client = await buildMiraklClientForChannel(storeId, channelKey);
      if (!client) continue;
      const updatedSince = options.fullSync
        ? undefined
        : await resolveChannelUpdatedSince(storeId, channelKey);
      const rawThreads = await client.listThreads(updatedSince);
      for (const raw of rawThreads) {
        const norm = normalizeMiraklThread(raw);
        if (await persistNormalizedThread(storeId, channelKey, norm)) {
          threadsSynced += 1;
        }
      }
    } catch (err) {
      errors.push({
        channel: channelKey,
        error: err instanceof Error ? err.message : "Error sincronizando mensajería Mirakl",
      });
    }
  }

  return { channelsChecked: activeMiraklChannels.length, threadsSynced, errors };
}
