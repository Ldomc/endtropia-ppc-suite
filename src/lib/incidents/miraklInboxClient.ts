// Endtropia Hub — Mirakl Inbox & Incidents HTTP Client (M11 / M12 / OR64)
// Strictly server-only; never exposes Mirakl API keys to clients.

import { getMiraklBaseUrl } from "@/lib/marketplaces/mirakl/client";
import type { MiraklEnvironment } from "@/lib/marketplaces/mirakl/types";
import type { MiraklChannelKey } from "@/lib/marketplaces/registry";
import type { MiraklRawThread } from "./types";
import type { ReplyAttachmentFile } from "./replyFiles";

export interface MiraklInboxClientOptions {
  apiKey: string;
  channelKey: MiraklChannelKey;
  environment: MiraklEnvironment;
  baseUrlOverride?: string;
  shopId?: string | null;
  timeoutMs?: number;
}

export class MiraklInboxClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly shopId?: string | null;
  private readonly timeoutMs: number;

  constructor(options: MiraklInboxClientOptions) {
    if (!options.apiKey) throw new Error("Mirakl API key is required");
    this.apiKey = options.apiKey;
    this.shopId = options.shopId;
    this.timeoutMs = options.timeoutMs ?? 15000;
    this.baseUrl = options.baseUrlOverride
      ? options.baseUrlOverride.replace(/\/+$/, "")
      : getMiraklBaseUrl(options.channelKey, options.environment);
  }

  private buildUrl(path: string, params?: Record<string, string>): string {
    const url = new URL(path, this.baseUrl);
    if (this.shopId) url.searchParams.set("shop_id", this.shopId);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        url.searchParams.set(k, v);
      }
    }
    return url.toString();
  }

  /** M11: GET /api/inbox/threads?with_messages=true (seek pagination via next_page_token) */
  async listThreads(updatedSinceIso?: string, maxPages = 10): Promise<MiraklRawThread[]> {
    const all: MiraklRawThread[] = [];
    let pageToken: string | undefined;

    // ponytail: tope de 10 páginas (~500 hilos) por sincronización; pasar a cola incremental si supera ese volumen.
    for (let page = 0; page < maxPages; page += 1) {
      const params: Record<string, string> = { with_messages: "true" };
      if (pageToken) {
        params.page_token = pageToken;
      } else if (updatedSinceIso) {
        params.updated_since = updatedSinceIso;
      }

      const res = await fetch(this.buildUrl("/api/inbox/threads", params), {
        method: "GET",
        headers: {
          Authorization: this.apiKey,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(this.timeoutMs),
        cache: "no-store",
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`Mirakl M11 error (${res.status}): ${detail.slice(0, 220)}`);
      }

      const json = (await res.json()) as {
        data?: MiraklRawThread[];
        next_page_token?: string | null;
      };
      if (Array.isArray(json.data)) {
        all.push(...json.data);
      }
      if (!json.next_page_token) break;
      pageToken = json.next_page_token;
    }

    return all;
  }

  /** M12: POST /api/inbox/threads/{thread_id}/message (multipart/form-data message_input + files) */
  async replyToThread(params: {
    threadId: string;
    body: string;
    to: Array<{ id?: string; type: "CUSTOMER" | "OPERATOR" }>;
    files?: ReplyAttachmentFile[];
  }): Promise<{ message_id: string; thread_id: string }> {
    const form = new FormData();
    const payload = JSON.stringify({
      body: params.body,
      to: params.to,
    });
    form.append("message_input", new Blob([payload], { type: "application/json" }));
    for (const file of params.files ?? []) {
      form.append("files", new Blob([file.buffer], { type: file.type }), file.name);
    }

    const res = await fetch(
      this.buildUrl(`/api/inbox/threads/${encodeURIComponent(params.threadId)}/message`),
      {
        method: "POST",
        headers: {
          Authorization: this.apiKey,
          Accept: "application/json",
        },
        body: form,
        signal: AbortSignal.timeout(this.timeoutMs),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Mirakl M12 error (${res.status}): ${detail.slice(0, 220)}`);
    }

    return (await res.json()) as { message_id: string; thread_id: string };
  }

  /** OR64: PUT /api/orders/{order_id}/lines/{line}/resolve_incident */
  async resolveOrderLineIncident(orderId: string, orderLineId: string): Promise<void> {
    const res = await fetch(
      this.buildUrl(
        `/api/orders/${encodeURIComponent(orderId)}/lines/${encodeURIComponent(orderLineId)}/resolve_incident`
      ),
      {
        method: "PUT",
        headers: {
          Authorization: this.apiKey,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(this.timeoutMs),
        cache: "no-store",
      }
    );

    if (!res.ok && res.status !== 204) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Mirakl OR64 error (${res.status}): ${detail.slice(0, 220)}`);
    }
  }

  /** OR43: POST /api/orders/{order_id}/threads (multipart/form-data thread_input) */
  async createOrderThread(params: {
    orderId: string;
    subject: string;
    body: string;
    to: Array<"CUSTOMER" | "OPERATOR">;
  }): Promise<{ thread_id: string; message_id: string }> {
    const form = new FormData();
    const payload = JSON.stringify({
      body: params.body,
      to: params.to,
      topic: { type: "FREE_TEXT", value: params.subject },
    });
    form.append("thread_input", new Blob([payload], { type: "application/json" }));

    const res = await fetch(
      this.buildUrl(`/api/orders/${encodeURIComponent(params.orderId)}/threads`),
      {
        method: "POST",
        headers: {
          Authorization: this.apiKey,
          Accept: "application/json",
        },
        body: form,
        signal: AbortSignal.timeout(this.timeoutMs),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Mirakl OR43 error (${res.status}): ${detail.slice(0, 220)}`);
    }

    return (await res.json()) as { thread_id: string; message_id: string };
  }

  /** M13: GET /api/inbox/threads/{attachment_id}/download */
  async downloadAttachment(attachmentId: string): Promise<{
    buffer: ArrayBuffer;
    contentType: string;
    contentDisposition: string | null;
  }> {
    const res = await fetch(
      this.buildUrl(`/api/inbox/threads/${encodeURIComponent(attachmentId)}/download`),
      {
        method: "GET",
        headers: {
          Authorization: this.apiKey,
        },
        signal: AbortSignal.timeout(this.timeoutMs),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Mirakl M13 error (${res.status}): ${detail.slice(0, 220)}`);
    }

    return {
      buffer: await res.arrayBuffer(),
      contentType: res.headers.get("content-type") || "application/octet-stream",
      contentDisposition: res.headers.get("content-disposition"),
    };
  }
}
