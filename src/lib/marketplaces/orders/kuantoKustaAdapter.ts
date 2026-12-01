// Endtropia Hub — KuantoKusta KMS Orders Adapter
// Communicates with KK Seller KMS API (prod/sandbox) using per-store x-api-key and 429 pacing

import { normalizeKuantoKustaOrder, type KuantoKustaRawOrder } from "./orderNormalizer.ts";
import type { MarketplaceOrderAdapter, NormalizedMarketplaceOrder } from "./types.ts";

export type KuantoKustaKmsEnvironment = "prod" | "test";

export const KK_KMS_BASE_URLS: Record<KuantoKustaKmsEnvironment, string> = {
  prod: "https://seller.kuantokusta.pt",
  test: "https://seller-sandbox.kuantokusta.pt",
};

export interface KuantoKustaCancellationReason {
  id: string;
  reason: string;
}

export interface KuantoKustaOrderAdapterOptions {
  kmsApiKey: string;
  environment?: KuantoKustaKmsEnvironment;
  idSuffix?: string | null;
  baseUrl?: string;
  timeoutMs?: number;
  pageDelayMs?: number;
  max429RetryMs?: number;
}

const KK_PAGE_SIZE = 100;
const KK_MAX_PAGES = 5;
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function resolveKuantoKustaKmsBaseUrl(
  environment: KuantoKustaKmsEnvironment = "prod",
  override?: string
): string {
  const chosen = override?.trim() || KK_KMS_BASE_URLS[environment] || KK_KMS_BASE_URLS.prod;
  return chosen.replace(/\/+$/, "");
}

function parseRetryAfterMs(headerVal: string | null, capMs: number): number {
  const raw = Number(headerVal);
  if (Number.isFinite(raw) && raw > 0) {
    return Math.min(capMs, Math.max(500, Math.round(raw * 1000)));
  }
  return Math.min(capMs, 5000);
}

function extractArrayPayload<T>(body: unknown, keys: string[]): T[] {
  if (Array.isArray(body)) return body as T[];
  if (body && typeof body === "object") {
    const obj = body as Record<string, unknown>;
    for (const k of keys) {
      if (Array.isArray(obj[k])) return obj[k] as T[];
    }
  }
  return [];
}

export class KuantoKustaOrderAdapter implements MarketplaceOrderAdapter {
  readonly channelKey = "kuantokusta";
  readonly channelLabel = "KuantoKusta";
  private readonly kmsApiKey: string;
  private readonly idSuffix: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly pageDelayMs: number;
  private readonly max429RetryMs: number;

  constructor(options: KuantoKustaOrderAdapterOptions) {
    if (!options.kmsApiKey.trim()) {
      throw new Error("KuantoKusta KMS API key is required");
    }
    this.kmsApiKey = options.kmsApiKey.trim();
    this.idSuffix = (options.idSuffix ?? "").trim();
    this.baseUrl = resolveKuantoKustaKmsBaseUrl(options.environment ?? "prod", options.baseUrl);
    this.timeoutMs = options.timeoutMs ?? 15000;
    this.pageDelayMs = options.pageDelayMs ?? 250;
    this.max429RetryMs = options.max429RetryMs ?? 31000;
  }

  private async request(path: string, init: RequestInit = {}): Promise<Response> {
    const url = new URL(path, this.baseUrl).toString();
    const headers: Record<string, string> = {
      Accept: "application/json",
      "x-api-key": this.kmsApiKey,
      ...((init.headers as Record<string, string> | undefined) ?? {}),
    };

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const res = await fetch(url, {
        ...init,
        headers,
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (res.status !== 429 || attempt === 1) return res;
      const waitMs = parseRetryAfterMs(res.headers.get("retry-after"), this.max429RetryMs);
      await sleep(waitMs);
    }
    throw new Error("KuantoKusta KMS rate limit (429)");
  }

  async getOrdersCount(): Promise<number> {
    const res = await this.request("/api/kms/orders/count", { method: "GET" });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`KuantoKusta KMS count failed [HTTP ${res.status}]: ${errText.slice(0, 250)}`);
    }
    const body = (await res.json().catch(() => ({}))) as { count?: unknown };
    return Number(body.count ?? 0) || 0;
  }

  async getCancellationReasons(): Promise<KuantoKustaCancellationReason[]> {
    const res = await this.request("/api/kms/cancellation-reasons?page=1&maxResultsPerPage=100", {
      method: "GET",
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`KuantoKusta KMS cancellation-reasons failed [HTTP ${res.status}]: ${errText.slice(0, 250)}`);
    }
    const body = (await res.json()) as unknown;
    return extractArrayPayload<KuantoKustaCancellationReason>(body, ["reasons", "data"]).filter(
      (r) => typeof r?.id === "string" && typeof r?.reason === "string"
    );
  }

  async fetchRecentOrders(lookbackHours = 72): Promise<NormalizedMarketplaceOrder[]> {
    const now = new Date();
    const gte = new Date(now.getTime() - lookbackHours * 3600_000).toISOString();
    const lte = now.toISOString();

    const collected: KuantoKustaRawOrder[] = [];
    const seenIds = new Set<string>();

    for (let page = 1; page <= KK_MAX_PAGES; page += 1) {
      if (page > 1 && this.pageDelayMs > 0) await sleep(this.pageDelayMs);

      const params = new URLSearchParams({
        page: String(page),
        maxResultsPerPage: String(KK_PAGE_SIZE),
        createdAt_gte: gte,
        createdAt_lte: lte,
      });

      const res = await this.request(`/api/kms/orders?${params.toString()}`, { method: "GET" });
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new Error(`KuantoKusta KMS GET orders failed [HTTP ${res.status}]: ${errText.slice(0, 300)}`);
      }

      const body = (await res.json()) as unknown;
      const rawOrders = extractArrayPayload<KuantoKustaRawOrder>(body, ["orders", "data"]);

      let addedOnPage = 0;
      for (const o of rawOrders) {
        const oid = String(o.orderId ?? "").trim();
        if (oid && seenIds.has(oid)) continue;
        if (oid) seenIds.add(oid);
        collected.push(o);
        addedOnPage += 1;
      }

      if (rawOrders.length < KK_PAGE_SIZE || addedOnPage === 0) break;
    }

    return collected.map((o) => normalizeKuantoKustaOrder(o, this.idSuffix));
  }

  async acceptOrder(order: NormalizedMarketplaceOrder): Promise<void> {
    const res = await this.request(
      `/api/kms/orders/${encodeURIComponent(order.externalOrderId)}/approve`,
      { method: "PATCH" }
    );
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`KuantoKusta KMS approve failed [HTTP ${res.status}]: ${errText.slice(0, 300)}`);
    }
  }

  async cancelOrder(externalOrderId: string, reasonId: string): Promise<void> {
    const res = await this.request(
      `/api/kms/orders/${encodeURIComponent(externalOrderId)}/cancel`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reasonId }),
      }
    );
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`KuantoKusta KMS cancel failed [HTTP ${res.status}]: ${errText.slice(0, 300)}`);
    }
  }
}
