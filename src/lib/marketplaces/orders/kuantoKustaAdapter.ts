// Endtropia Hub — KuantoKusta KMS Orders Adapter
// Communicates with https://seller.kuantokusta.pt/api/kms/orders using per-store x-api-key

import { normalizeKuantoKustaOrder, type KuantoKustaRawOrder } from "./orderNormalizer.ts";
import type { MarketplaceOrderAdapter, NormalizedMarketplaceOrder } from "./types.ts";

export interface KuantoKustaOrderAdapterOptions {
  kmsApiKey: string;
  idSuffix?: string | null;
  baseUrl?: string;
  timeoutMs?: number;
}

const DEFAULT_KK_KMS_BASE_URL = "https://seller.kuantokusta.pt";
const KK_PAGE_SIZE = 100;
const KK_MAX_PAGES = 5;

export class KuantoKustaOrderAdapter implements MarketplaceOrderAdapter {
  readonly channelKey = "kuantokusta";
  readonly channelLabel = "KuantoKusta";
  private readonly kmsApiKey: string;
  private readonly idSuffix: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(options: KuantoKustaOrderAdapterOptions) {
    if (!options.kmsApiKey.trim()) {
      throw new Error("KuantoKusta KMS API key is required");
    }
    this.kmsApiKey = options.kmsApiKey.trim();
    this.idSuffix = (options.idSuffix ?? "").trim();
    this.baseUrl = (options.baseUrl ?? DEFAULT_KK_KMS_BASE_URL).replace(/\/+$/, "");
    this.timeoutMs = options.timeoutMs ?? 15000;
  }

  async fetchRecentOrders(lookbackHours = 72): Promise<NormalizedMarketplaceOrder[]> {
    const now = new Date();
    const gte = new Date(now.getTime() - lookbackHours * 3600_000).toISOString();
    const lte = now.toISOString();

    const collected: KuantoKustaRawOrder[] = [];
    const seenIds = new Set<string>();

    for (let page = 1; page <= KK_MAX_PAGES; page += 1) {
      const url = new URL("/api/kms/orders", this.baseUrl);
      url.searchParams.set("page", String(page));
      url.searchParams.set("maxResultsPerPage", String(KK_PAGE_SIZE));
      url.searchParams.set("createdAt_gte", gte);
      url.searchParams.set("createdAt_lte", lte);

      const res = await fetch(url.toString(), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "x-api-key": this.kmsApiKey,
        },
        signal: AbortSignal.timeout(this.timeoutMs),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new Error(`KuantoKusta KMS GET orders failed [HTTP ${res.status}]: ${errText.slice(0, 300)}`);
      }

      const body = (await res.json()) as unknown;
      const rawOrders: KuantoKustaRawOrder[] = Array.isArray(body)
        ? (body as KuantoKustaRawOrder[])
        : body && typeof body === "object" && Array.isArray((body as { orders?: unknown }).orders)
        ? ((body as { orders: KuantoKustaRawOrder[] }).orders)
        : body && typeof body === "object" && Array.isArray((body as { data?: unknown }).data)
        ? ((body as { data: KuantoKustaRawOrder[] }).data)
        : [];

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
    const url = new URL(
      `/api/kms/orders/${encodeURIComponent(order.externalOrderId)}/approve`,
      this.baseUrl
    );

    const res = await fetch(url.toString(), {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        "x-api-key": this.kmsApiKey,
      },
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`KuantoKusta KMS approve failed [HTTP ${res.status}]: ${errText.slice(0, 300)}`);
    }
  }
}
