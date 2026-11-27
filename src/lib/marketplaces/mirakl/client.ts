// Endtropia Hub — Mirakl MMP Seller HTTP Client
// Communicates with Mirakl API (OF01 / OF02 / OF03) with strict timeout and secret isolation

import type { MiraklEnvironment } from "./types.ts";
import { getMiraklChannel, type MiraklChannelKey } from "../registry.ts";
import type {
  MiraklAcceptLine,
  MiraklGetOrdersParams,
  MiraklOrdersResponse,
} from "../orders/miraklTypes.ts";

export type {
  MiraklAcceptLine,
  MiraklGetOrdersParams,
  MiraklOrder,
  MiraklOrderAddress,
  MiraklOrderLine,
  MiraklOrdersResponse,
} from "../orders/miraklTypes.ts";

export interface MiraklClientOptions {
  apiKey: string;
  channelKey?: MiraklChannelKey;
  environment?: MiraklEnvironment;
  baseUrlOverride?: string;
  shopId?: string | null;
  timeoutMs?: number;
}

export interface MiraklUploadResponse {
  import_id: number;
  product_import_id?: number;
}

export interface MiraklImportStatusResponse {
  import_id: number;
  status: "WAITING_SYNCHRONIZATION_PRODUCT" | "WAITING" | "RUNNING" | "COMPLETE" | "FAILED";
  lines_read: number;
  lines_in_success: number;
  lines_in_error: number;
  lines_in_pending?: number;
  has_error_report: boolean;
  date_created?: string;
  reason_status?: string;
  mode?: string;
}

/** Resolves verified Mirakl base URL and fails closed when a channel lacks a verified sandbox URL. */
export function getMiraklBaseUrl(
  channelKey: MiraklChannelKey = "pccomponentes",
  environment: MiraklEnvironment = "test"
): string {
  const channel = getMiraklChannel(channelKey);
  if (!channel) {
    throw new Error(`Canal Mirakl no soportado: ${channelKey}`);
  }
  if (environment === "test") {
    if (!channel.urls.test) {
      throw new Error(
        `El canal ${channel.label} no tiene URL Staging/Test verificada. Selecciona Producción antes de sincronizar.`
      );
    }
    return channel.urls.test.replace(/\/+$/, "");
  }
  return channel.urls.prod.replace(/\/+$/, "");
}

export class MiraklMmpClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly shopId?: string | null;
  private readonly timeoutMs: number;

  constructor(options: MiraklClientOptions) {
    if (!options.apiKey) {
      throw new Error("Mirakl API key is required");
    }
    this.apiKey = options.apiKey;
    this.shopId = options.shopId;
    this.timeoutMs = options.timeoutMs ?? 15000;

    if (options.baseUrlOverride) {
      this.baseUrl = options.baseUrlOverride.replace(/\/+$/, "");
    } else {
      this.baseUrl = getMiraklBaseUrl(
        options.channelKey ?? "pccomponentes",
        options.environment ?? "test"
      );
    }
  }

  private buildUrl(path: string): string {
    const url = new URL(path, this.baseUrl);
    if (this.shopId) {
      url.searchParams.set("shop_id", this.shopId);
    }
    return url.toString();
  }

  /**
   * OF01: Import offer CSV file (mode: 'NORMAL' | 'REPLACE')
   */
  async uploadOffersCsv(
    csvContent: string,
    mode: "NORMAL" | "REPLACE" = "NORMAL"
  ): Promise<MiraklUploadResponse> {
    const url = new URL(this.buildUrl("/api/offers/imports"));
    url.searchParams.set("mode", mode);

    const formData = new FormData();
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    formData.append("file", blob, "offers.csv");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Authorization: this.apiKey,
          Accept: "application/json",
        },
        body: formData,
        signal: controller.signal,
      });

      if (!res.ok) {
        const errorText = await res.text().catch(() => "");
        throw new Error(`Mirakl OF01 upload failed [HTTP ${res.status}]: ${errorText.slice(0, 300)}`);
      }

      const json = (await res.json()) as MiraklUploadResponse;
      return json;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * OF02: Get information and statistics about an offer import
   */
  async getImportStatus(importId: number | string): Promise<MiraklImportStatusResponse> {
    const url = this.buildUrl(`/api/offers/imports/${importId}`);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: this.apiKey,
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        const errorText = await res.text().catch(() => "");
        throw new Error(`Mirakl OF02 status failed [HTTP ${res.status}]: ${errorText.slice(0, 300)}`);
      }

      const json = (await res.json()) as MiraklImportStatusResponse;
      return json;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * OF03: Get error report for an import (CSV)
   */
  async getErrorReport(importId: number | string): Promise<string> {
    const url = this.buildUrl(`/api/offers/imports/${importId}/error_report`);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: this.apiKey,
          Accept: "text/csv, application/json",
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        const errorText = await res.text().catch(() => "");
        throw new Error(`Mirakl OF03 error report failed [HTTP ${res.status}]: ${errorText.slice(0, 300)}`);
      }

      return await res.text();
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * OR11: List orders with pagination
   */
  async getOrders(params: MiraklGetOrdersParams = {}): Promise<MiraklOrdersResponse> {
    const url = new URL(this.buildUrl("/api/orders"));
    if (params.startDate) url.searchParams.set("start_date", params.startDate);
    if (params.startUpdateDate) url.searchParams.set("start_update_date", params.startUpdateDate);
    if (params.orderStateCodes && params.orderStateCodes.length > 0) {
      url.searchParams.set("order_state_codes", params.orderStateCodes.join(","));
    }
    if (params.orderIds && params.orderIds.length > 0) {
      url.searchParams.set("order_ids", params.orderIds.join(","));
    }
    url.searchParams.set("max", String(Math.min(100, Math.max(1, params.max ?? 100))));
    if (params.offset && params.offset > 0) {
      url.searchParams.set("offset", String(params.offset));
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(url.toString(), {
        method: "GET",
        headers: {
          Authorization: this.apiKey,
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        const errorText = await res.text().catch(() => "");
        throw new Error(`Mirakl OR11 list orders failed [HTTP ${res.status}]: ${errorText.slice(0, 300)}`);
      }

      const json = (await res.json()) as Partial<MiraklOrdersResponse>;
      return {
        orders: Array.isArray(json.orders) ? json.orders : [],
        total_count: typeof json.total_count === "number" ? json.total_count : undefined,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * OR21: Accept or refuse all order lines for a WAITING_ACCEPTANCE order (returns 204 No Content)
   */
  async acceptOrder(orderId: string, orderLines: MiraklAcceptLine[]): Promise<void> {
    const url = this.buildUrl(`/api/orders/${encodeURIComponent(orderId)}/accept`);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(url, {
        method: "PUT",
        headers: {
          Authorization: this.apiKey,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ order_lines: orderLines }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errorText = await res.text().catch(() => "");
        throw new Error(`Mirakl OR21 accept failed [HTTP ${res.status}]: ${errorText.slice(0, 300)}`);
      }
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
