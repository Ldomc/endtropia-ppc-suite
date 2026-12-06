// Endtropia Hub — Unified Incident & Messaging Service (Fase 7, Server-Only)

import { randomUUID } from "node:crypto";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { buildBackMarketSavClient } from "./backmarketSync";
import { buildMiraklClientForChannel } from "./incidentSync";
import type { ReplyAttachmentFile } from "./replyFiles";
import {
  computeIncidentSummary,
  resolveReplyRecipients,
  type IncidentCenterSummary,
  type MarketplaceMessageRow,
  type MarketplaceThreadRow,
} from "./types";

export async function listStoreIncidents(
  storeId: string,
  filters: { status?: string; channel?: string; q?: string; onlyIncidents?: boolean } = {}
): Promise<{ threads: MarketplaceThreadRow[]; summary: IncidentCenterSummary }> {
  const admin = createInsForgeAdminClient();
  const { data, error } = await admin.database
    .from("marketplace_threads")
    .select("*")
    .eq("store_id", storeId)
    .order("last_message_at", { ascending: false })
    .limit(200);

  if (error) throw new Error(error.message || "Error cargando hilos de incidencias.");
  const all = (data ?? []) as MarketplaceThreadRow[];
  const summary = computeIncidentSummary(all);

  const qLower = filters.q?.trim().toLowerCase() ?? "";
  const threads = all.filter((t) => {
    if (filters.status && filters.status !== "all" && t.status !== filters.status) return false;
    if (filters.channel && filters.channel !== "all" && t.channel_key !== filters.channel) return false;
    if (filters.onlyIncidents && !t.is_incident) return false;
    if (qLower) {
      const hay = `${t.subject} ${t.customer_name ?? ""} ${t.external_order_id ?? ""} ${t.last_message_preview ?? ""}`.toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  return { threads, summary };
}

export async function getStoreThreadDetail(
  storeId: string,
  threadId: string
): Promise<{ thread: MarketplaceThreadRow; messages: MarketplaceMessageRow[] } | null> {
  const admin = createInsForgeAdminClient();
  const [{ data: thread }, { data: messages }] = await Promise.all([
    admin.database
      .from("marketplace_threads")
      .select("*")
      .eq("store_id", storeId)
      .eq("id", threadId)
      .maybeSingle(),
    admin.database
      .from("marketplace_messages")
      .select("*")
      .eq("store_id", storeId)
      .eq("thread_id", threadId)
      .order("sent_at", { ascending: true })
      .limit(250),
  ]);

  if (!thread) return null;
  return {
    thread: thread as MarketplaceThreadRow,
    messages: (messages ?? []) as MarketplaceMessageRow[],
  };
}

export async function replyToStoreThread(params: {
  storeId: string;
  threadId: string;
  body: string;
  senderName: string;
  recipientType?: "CUSTOMER" | "OPERATOR";
  files?: ReplyAttachmentFile[];
}): Promise<{ deliveredRemotely: boolean; messageId: string }> {
  const detail = await getStoreThreadDetail(params.storeId, params.threadId);
  if (!detail) throw new Error("Hilo no encontrado.");
  const { thread } = detail;

  let externalMsgId = `local-${randomUUID()}`;
  let deliveredRemotely = false;

  if (!thread.external_thread_id.startsWith("manual-")) {
    if (thread.channel_key === "backmarket") {
      const bmClient = await buildBackMarketSavClient(params.storeId);
      if (bmClient) {
        const res = await bmClient.replyToCareFolder(
          thread.external_thread_id,
          params.body,
          params.files
        );
        if (res.id !== undefined && res.id !== null) externalMsgId = String(res.id);
        deliveredRemotely = true;
      }
    } else {
      const miraklClient = await buildMiraklClientForChannel(params.storeId, thread.channel_key);
      if (miraklClient) {
        const to = resolveReplyRecipients(thread.participants ?? [], params.recipientType);
        const remoteRes = await miraklClient.replyToThread({
          threadId: thread.external_thread_id,
          body: params.body,
          to,
          files: params.files,
        });
        externalMsgId = remoteRes.message_id || externalMsgId;
        deliveredRemotely = true;
      }
    }
  }

  const nowIso = new Date().toISOString();
  const admin = createInsForgeAdminClient();
  const { data: inserted, error: msgErr } = await admin.database
    .from("marketplace_messages")
    .insert({
      store_id: params.storeId,
      thread_id: thread.id,
      external_message_id: externalMsgId,
      sender_type: "SHOP",
      sender_name: params.senderName,
      body: params.body,
      sent_at: nowIso,
      attachments: (params.files ?? []).map((f) => ({ name: f.name })),
    })
    .select("id")
    .single();

  if (msgErr) throw new Error(msgErr.message || "No se pudo guardar el mensaje.");

  await admin.database
    .from("marketplace_threads")
    .update({
      status: "awaiting_customer",
      reply_needed_since: null,
      unread_count: 0,
      last_message_at: nowIso,
      last_message_preview: params.body.slice(0, 180),
      updated_at: nowIso,
    })
    .eq("store_id", params.storeId)
    .eq("id", thread.id);

  return { deliveredRemotely, messageId: (inserted as { id: string }).id };
}

export async function resolveStoreThreadIncident(params: {
  storeId: string;
  threadId: string;
  orderLineId?: string;
  note?: string;
  actorName: string;
}): Promise<{ resolvedRemotely: boolean }> {
  const detail = await getStoreThreadDetail(params.storeId, params.threadId);
  if (!detail) throw new Error("Hilo no encontrado.");
  const { thread } = detail;

  const lineId = params.orderLineId?.trim() || thread.order_line_id?.trim() || "";
  let resolvedRemotely = false;

  if (!thread.external_thread_id.startsWith("manual-")) {
    if (thread.channel_key === "backmarket") {
      if (params.note?.trim()) {
        const bmClient = await buildBackMarketSavClient(params.storeId);
        await bmClient?.postCareFolderNote(thread.external_thread_id, params.note.trim());
      }
    } else if (thread.external_order_id && lineId) {
      const miraklClient = await buildMiraklClientForChannel(params.storeId, thread.channel_key);
      if (miraklClient) {
        await miraklClient.resolveOrderLineIncident(thread.external_order_id, lineId);
        resolvedRemotely = true;
      }
    }
  }

  const nowIso = new Date().toISOString();
  const admin = createInsForgeAdminClient();
  await admin.database
    .from("marketplace_threads")
    .update({
      status: "resolved",
      order_line_id: lineId || thread.order_line_id,
      reply_needed_since: null,
      unread_count: 0,
      updated_at: nowIso,
    })
    .eq("store_id", params.storeId)
    .eq("id", thread.id);

  if (params.note) {
    await admin.database.from("marketplace_messages").insert({
      store_id: params.storeId,
      thread_id: thread.id,
      external_message_id: `system-${randomUUID()}`,
      sender_type: "SYSTEM",
      sender_name: params.actorName,
      body: `Incidencia resuelta${resolvedRemotely ? " (OR64 Mirakl)" : ""}: ${params.note}`,
      sent_at: nowIso,
      attachments: [],
    });
  }

  return { resolvedRemotely };
}

export async function createManualStoreIncident(params: {
  storeId: string;
  channelKey: string;
  subject: string;
  customerName?: string;
  externalOrderId?: string;
  orderLineId?: string;
  recipientType?: "CUSTOMER" | "OPERATOR";
  isIncident: boolean;
  body: string;
  actorName: string;
}): Promise<{ threadId: string; createdRemotely: boolean }> {
  const nowIso = new Date().toISOString();
  const orderId = params.externalOrderId?.trim() || "";
  const recipientType = params.recipientType ?? "CUSTOMER";

  let externalThreadId = `manual-${randomUUID()}`;
  let externalMsgId = `manual-msg-${randomUUID()}`;
  let createdRemotely = false;

  if (params.channelKey !== "manual" && orderId) {
    const miraklClient = await buildMiraklClientForChannel(params.storeId, params.channelKey);
    if (miraklClient) {
      const remote = await miraklClient.createOrderThread({
        orderId,
        subject: params.subject,
        body: params.body,
        to: [recipientType],
      });
      externalThreadId = remote.thread_id || externalThreadId;
      externalMsgId = remote.message_id || externalMsgId;
      createdRemotely = true;
    }
  }

  const admin = createInsForgeAdminClient();
  const { data: thread, error } = await admin.database
    .from("marketplace_threads")
    .insert({
      store_id: params.storeId,
      channel_key: params.channelKey,
      external_thread_id: externalThreadId,
      entity_type: orderId ? "MMP_ORDER" : "MANUAL",
      external_order_id: orderId || null,
      order_line_id: params.orderLineId || null,
      subject: params.subject,
      customer_name: params.customerName || null,
      status: createdRemotely ? "awaiting_customer" : "awaiting_shop",
      is_incident: params.isIncident,
      reply_needed_since: createdRemotely ? null : nowIso,
      last_message_at: nowIso,
      last_message_preview: params.body.slice(0, 180),
      unread_count: createdRemotely ? 0 : 1,
      participants: params.customerName
        ? [{ type: "CUSTOMER", display_name: params.customerName }]
        : [],
    })
    .select("id")
    .single();

  if (error || !thread) throw new Error(error?.message || "No se pudo crear la incidencia.");
  const threadId = (thread as { id: string }).id;

  await admin.database.from("marketplace_messages").insert({
    store_id: params.storeId,
    thread_id: threadId,
    external_message_id: externalMsgId,
    sender_type: createdRemotely ? "SHOP" : "SYSTEM",
    sender_name: params.actorName,
    body: params.body,
    sent_at: nowIso,
    attachments: [],
  });

  return { threadId, createdRemotely };
}
