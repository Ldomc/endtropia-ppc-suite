// Endtropia Hub — Pure BackMarket SAV Normalizer & Date Formatter (0 I/O, node --test ready)

import type { BackMarketSavCareFolder } from "./backmarketSavClient.ts";
import type { NormalizedThreadPayload, SenderType, ThreadStatus } from "./types.ts";

/** Formats ISO date/ms into BackMarket SAV query format `YYYY-MM-DD-hh-mm` (UTC). */
export function formatBackMarketSavDate(isoOrMs: string | number): string | null {
  const ms = typeof isoOrMs === "number" ? isoOrMs : Date.parse(isoOrMs);
  if (!Number.isFinite(ms)) return null;
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}-${pad(
    d.getUTCHours()
  )}-${pad(d.getUTCMinutes())}`;
}

function mapBackMarketSender(initiator?: string | null): SenderType {
  const norm = (initiator ?? "").toLowerCase();
  if (norm.includes("merchant") || norm.includes("seller") || norm.includes("shop")) return "SHOP";
  if (norm.includes("backmarket") || norm.includes("operator") || norm.includes("sav")) {
    return "OPERATOR";
  }
  if (norm.includes("client") || norm.includes("customer") || norm.includes("buyer")) {
    return "CUSTOMER";
  }
  return "CUSTOMER";
}

function resolveAttachmentLabel(url: string, fallbackId: string): string {
  try {
    const name = new URL(url).pathname.split("/").filter(Boolean).pop();
    if (name) return decodeURIComponent(name).slice(0, 120);
  } catch {
    // ignore invalid URL
  }
  return `adjunto-${fallbackId}`;
}

export function normalizeBackMarketCareFolder(
  folder: BackMarketSavCareFolder
): NormalizedThreadPayload {
  const folderId = String(folder.id);
  const clientName =
    [folder.client?.first_name, folder.client?.last_name]
      .map((v) => v?.trim())
      .filter(Boolean)
      .join(" ") || null;

  const firstIssue = folder.lines
    ?.flatMap((l) => l.issues ?? [])
    .find((iss) => iss.customerIssue?.trim())?.customerIssue?.trim();

  const orderId =
    folder.orderline?.order !== undefined && folder.orderline?.order !== null
      ? String(folder.orderline.order)
      : null;
  const orderLineId =
    folder.orderline?.id !== undefined && folder.orderline?.id !== null
      ? String(folder.orderline.id)
      : null;

  const messages = (folder.messages ?? [])
    .filter((m) => typeof m.message === "string" && m.message.trim().length > 0)
    .map((m, idx) => {
      const msgId = m.id !== undefined && m.id !== null ? String(m.id) : `${folderId}-msg-${idx}`;
      const senderType = mapBackMarketSender(m.initiator);
      const attachments = (m.attachments ?? []).map((att, attIdx) => {
        const attId =
          att.id !== undefined && att.id !== null ? String(att.id) : `${msgId}-att-${attIdx}`;
        const url = att.attachment?.trim() || undefined;
        return {
          id: attId,
          name: url ? resolveAttachmentLabel(url, attId) : `adjunto-${attId}`,
          ...(url ? { url } : {}),
        };
      });
      return {
        external_message_id: msgId,
        sender_type: senderType,
        sender_name:
          senderType === "CUSTOMER"
            ? clientName
            : senderType === "OPERATOR"
            ? "BackMarket SAV"
            : null,
        body: (m.message ?? "").trim(),
        sent_at:
          m.date_creation ||
          folder.date_last_message ||
          folder.date_modification ||
          folder.date_creation ||
          new Date().toISOString(),
        attachments,
      };
    })
    .sort((a, b) => a.sent_at.localeCompare(b.sent_at));

  const lastMessage = messages[messages.length - 1];
  const isClosed = Number(folder.state) === 9;
  let status: ThreadStatus = "open";
  let replyNeededSince: string | null = null;
  if (isClosed) {
    status = "resolved";
  } else if (lastMessage && lastMessage.sender_type !== "SHOP") {
    status = "awaiting_shop";
    replyNeededSince = lastMessage.sent_at;
  } else if (lastMessage?.sender_type === "SHOP") {
    status = "awaiting_customer";
  }

  const subject = (
    firstIssue ||
    (orderId ? `SAV BackMarket · Pedido ${orderId}` : `SAV BackMarket #${folderId}`)
  ).slice(0, 200);

  return {
    external_thread_id: folderId,
    entity_type: "BACKMARKET_SAV",
    external_order_id: orderId,
    order_line_id: orderLineId,
    subject,
    customer_name: clientName,
    status,
    is_incident: true,
    reply_needed_since: replyNeededSince,
    last_message_at:
      folder.date_last_message ||
      lastMessage?.sent_at ||
      folder.date_modification ||
      folder.date_creation ||
      new Date().toISOString(),
    last_message_preview: lastMessage ? lastMessage.body.slice(0, 180) : null,
    unread_count: status === "awaiting_shop" ? 1 : 0,
    participants: [
      ...(clientName ? [{ type: "CUSTOMER" as const, display_name: clientName }] : []),
      { type: "OPERATOR" as const, display_name: "BackMarket SAV" },
    ],
    messages,
  };
}
