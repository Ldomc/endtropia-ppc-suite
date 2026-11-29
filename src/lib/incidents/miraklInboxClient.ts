// Endtropia Hub — Mirakl Inbox & Incidents HTTP Client (M11 / M12 / OR64)
// Strictly server-only; never exposes Mirakl API keys to clients.

import { getMiraklBaseUrl } from "@/lib/marketplaces/mirakl/client";
import type { MiraklEnvironment } from "@/lib/marketplaces/mirakl/types";
import type { MiraklChannelKey } from "@/lib/marketplaces/registry";
import type { MiraklRawThread } from "./types";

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

  /** M11: GET /api/inbox/threads?with_messages=true */
  async listThreads(updatedSinceIso?: string): Promise<MiraklRawThread[]> {
    const params: Record<string, string> = { with_messages: "true" };
    if (updatedSinceIso) params.updated_since = updatedSinceIso;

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

    const json = (await res.json()) as { data?: MiraklRawThread[] };
    return Array.isArray(json.data) ? json.data : [];
  }

  /** M12: POST /api/inbox/threads/{thread_id}/message (multipart/form-data message_input) */
  async replyToThread(params: {
    threadId: string;
    body: string;
    to: Array<{ id?: string; type: "CUSTOMER" | "OPERATOR" }>;
  }): Promise<{ message_id: string; thread_id: string }> {
    const form = new FormData();
    const payload = JSON.stringify({
      body: params.body,
      to: params.to,
    });
    form.append("message_input", new Blob([payload], { type: "application/json" }));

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
}
