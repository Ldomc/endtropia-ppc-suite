import { z } from "zod";

export const THREAD_STATUSES = [
  "open",
  "awaiting_shop",
  "awaiting_customer",
  "resolved",
  "closed",
] as const;

export type ThreadStatus = (typeof THREAD_STATUSES)[number];
export type SenderType = "CUSTOMER" | "SHOP" | "OPERATOR" | "SYSTEM";

export interface ThreadParticipant {
  id?: string | null;
  type: "CUSTOMER" | "SHOP" | "OPERATOR";
  display_name?: string | null;
}

export interface MarketplaceThreadRow {
  id: string;
  store_id: string;
  channel_key: string;
  external_thread_id: string;
  entity_type: string;
  external_order_id: string | null;
  order_line_id: string | null;
  subject: string;
  customer_name: string | null;
  status: ThreadStatus;
  is_incident: boolean;
  reply_needed_since: string | null;
  last_message_at: string;
  last_message_preview: string | null;
  unread_count: number;
  participants: ThreadParticipant[];
  created_at: string;
  updated_at: string;
}

export interface MessageAttachment {
  id?: string;
  name?: string;
  url?: string;
}

export interface MarketplaceMessageRow {
  id: string;
  store_id: string;
  thread_id: string;
  external_message_id: string;
  sender_type: SenderType;
  sender_name: string | null;
  body: string;
  sent_at: string;
  attachments: MessageAttachment[];
  created_at: string;
}

export interface IncidentCenterSummary {
  total: number;
  awaitingShop: number;
  openIncidents: number;
  resolved: number;
}

export const replyThreadSchema = z.object({
  body: z.string().trim().min(1, "El mensaje no puede estar vacío.").max(4000),
  recipient_type: z.enum(["CUSTOMER", "OPERATOR"]).optional(),
});

export const resolveIncidentSchema = z.object({
  order_line_id: z.string().trim().min(1).max(120).optional(),
  note: z.string().trim().max(1000).optional(),
});

export const createManualIncidentSchema = z.object({
  channel_key: z.string().trim().min(1).max(64).default("manual"),
  subject: z.string().trim().min(3, "Indica un asunto claro.").max(200),
  customer_name: z.string().trim().max(120).optional(),
  external_order_id: z.string().trim().max(120).optional(),
  order_line_id: z.string().trim().max(120).optional(),
  recipient_type: z.enum(["CUSTOMER", "OPERATOR"]).default("CUSTOMER"),
  is_incident: z.boolean().default(true),
  body: z.string().trim().min(1, "Describe la incidencia o mensaje inicial.").max(4000),
});

export interface MiraklRawParticipant {
  id?: string | null;
  type?: string | null;
  display_name?: string | null;
}

export interface MiraklRawMessage {
  id?: string | null;
  body?: string | null;
  date_created?: string | null;
  from?: MiraklRawParticipant | null;
  attachments?: Array<{ id?: string; name?: string }> | null;
}

export interface MiraklRawThread {
  id: string;
  date_created?: string | null;
  date_updated?: string | null;
  entities?: Array<{ id?: string | null; type?: string | null; label?: string | null }> | null;
  topic?: { type?: string | null; value?: string | null } | null;
  authorized_participants?: MiraklRawParticipant[] | null;
  current_participants?: MiraklRawParticipant[] | null;
  metadata?: {
    last_message_date?: string | null;
    shop_reply_needed_since?: string | null;
    total_count?: number | null;
  } | null;
  messages?: MiraklRawMessage[] | null;
}

export interface NormalizedThreadPayload {
  external_thread_id: string;
  entity_type: string;
  external_order_id: string | null;
  order_line_id: string | null;
  subject: string;
  customer_name: string | null;
  status: ThreadStatus;
  is_incident: boolean;
  reply_needed_since: string | null;
  last_message_at: string;
  last_message_preview: string | null;
  unread_count: number;
  participants: ThreadParticipant[];
  messages: Array<{
    external_message_id: string;
    sender_type: SenderType;
    sender_name: string | null;
    body: string;
    sent_at: string;
    attachments: Array<{ id?: string; name?: string; url?: string }>;
  }>;
}

function normalizeParticipantType(raw?: string | null): "CUSTOMER" | "SHOP" | "OPERATOR" {
  const upper = (raw ?? "").toUpperCase();
  if (upper === "SHOP") return "SHOP";
  if (upper === "OPERATOR") return "OPERATOR";
  return "CUSTOMER";
}

function normalizeSenderType(raw?: string | null): SenderType {
  const upper = (raw ?? "").toUpperCase();
  if (upper === "SHOP" || upper === "OPERATOR" || upper === "CUSTOMER") return upper;
  return "SYSTEM";
}

export function normalizeMiraklThread(raw: MiraklRawThread): NormalizedThreadPayload {
  const entities = raw.entities ?? [];
  const orderEntity = entities.find((e) => (e.type ?? "").toUpperCase() === "MMP_ORDER");
  const orderLineEntity = entities.find((e) => (e.type ?? "").toUpperCase() === "MMP_ORDER_LINE");
  const primaryEntity = orderEntity ?? entities[0];

  const rawParticipants = [
    ...(raw.current_participants ?? []),
    ...(raw.authorized_participants ?? []),
  ];
  const seen = new Set<string>();
  const participants: ThreadParticipant[] = [];
  for (const p of rawParticipants) {
    const type = normalizeParticipantType(p.type);
    const key = `${type}:${p.id ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    participants.push({
      id: p.id ?? null,
      type,
      display_name: p.display_name ?? null,
    });
  }

  const customer = participants.find((p) => p.type === "CUSTOMER");
  const messages = (raw.messages ?? [])
    .filter((m): m is MiraklRawMessage => Boolean(m && typeof m.body === "string"))
    .map((m, idx) => ({
      external_message_id: m.id?.trim() || `${raw.id}-msg-${idx}`,
      sender_type: normalizeSenderType(m.from?.type),
      sender_name: m.from?.display_name?.trim() || null,
      body: m.body?.trim() || "",
      sent_at: m.date_created || raw.date_updated || raw.date_created || new Date().toISOString(),
      attachments: Array.isArray(m.attachments) ? m.attachments : [],
    }))
    .sort((a, b) => a.sent_at.localeCompare(b.sent_at));

  const lastMessage = messages[messages.length - 1];
  const replyNeededSince = raw.metadata?.shop_reply_needed_since ?? null;
  const topicText = raw.topic?.value?.trim() || primaryEntity?.label?.trim() || "Consulta de cliente";
  const isIncident =
    raw.topic?.type === "REASON_CODE" ||
    /inciden|reclam|claim|disput|devolu|rot|defect/i.test(topicText);

  let status: ThreadStatus = "open";
  if (replyNeededSince) {
    status = "awaiting_shop";
  } else if (lastMessage?.sender_type === "SHOP") {
    status = "awaiting_customer";
  }

  return {
    external_thread_id: raw.id,
    entity_type: primaryEntity?.type?.trim() || "MMP_ORDER",
    external_order_id: orderEntity?.id?.trim() || null,
    order_line_id: orderLineEntity?.id?.trim() || null,
    subject: topicText.slice(0, 200),
    customer_name: customer?.display_name?.trim() || null,
    status,
    is_incident: isIncident,
    reply_needed_since: replyNeededSince,
    last_message_at:
      raw.metadata?.last_message_date ||
      lastMessage?.sent_at ||
      raw.date_updated ||
      raw.date_created ||
      new Date().toISOString(),
    last_message_preview: lastMessage ? lastMessage.body.slice(0, 180) : null,
    unread_count: replyNeededSince ? 1 : 0,
    participants,
    messages,
  };
}

export function resolveReplyRecipients(
  participants: ThreadParticipant[],
  preferredType?: "CUSTOMER" | "OPERATOR"
): Array<{ id?: string; type: "CUSTOMER" | "OPERATOR" }> {
  const nonShop = participants.filter(
    (p): p is ThreadParticipant & { type: "CUSTOMER" | "OPERATOR" } =>
      p.type === "CUSTOMER" || p.type === "OPERATOR"
  );
  const picked = preferredType
    ? nonShop.filter((p) => p.type === preferredType)
    : nonShop.filter((p) => p.type === "CUSTOMER");
  const target = picked.length > 0 ? picked : nonShop;
  if (target.length === 0) {
    return [{ type: preferredType ?? "OPERATOR" }];
  }
  return target.map((p) => (p.id ? { id: p.id, type: p.type } : { type: p.type }));
}

export function computeIncidentSummary(
  threads: Array<Pick<MarketplaceThreadRow, "status" | "is_incident">>
): IncidentCenterSummary {
  let awaitingShop = 0;
  let openIncidents = 0;
  let resolved = 0;
  for (const t of threads) {
    if (t.status === "awaiting_shop") awaitingShop += 1;
    if (t.status === "resolved" || t.status === "closed") {
      resolved += 1;
    } else if (t.is_incident) {
      openIncidents += 1;
    }
  }
  return { total: threads.length, awaitingShop, openIncidents, resolved };
}

export function formatReplyWaitLabel(
  replyNeededSince: string | null | undefined,
  nowMs = Date.now()
): { label: string; urgent: boolean } | null {
  if (!replyNeededSince) return null;
  const parsed = Date.parse(replyNeededSince);
  if (!Number.isFinite(parsed)) return null;
  const diffHours = Math.max(0, Math.floor((nowMs - parsed) / 3_600_000));
  if (diffHours < 1) return { label: "< 1h", urgent: false };
  if (diffHours < 24) return { label: `${diffHours}h`, urgent: diffHours >= 12 };
  const days = Math.floor(diffHours / 24);
  return { label: `${days}d`, urgent: true };
}
