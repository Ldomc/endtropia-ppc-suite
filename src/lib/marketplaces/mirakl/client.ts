// Endtropia Hub — Mirakl MMP Seller HTTP Client
// Communicates with Mirakl API (OF01 / OF02 / OF03) with strict timeout and secret isolation

import type { MiraklEnvironment } from "./types.ts";
import { getMiraklChannel, type MiraklChannelKey } from "../registry.ts";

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
      const env = options.environment ?? "test";
      const channel = getMiraklChannel(options.channelKey ?? "pccomponentes");
      this.baseUrl = channel ? channel.urls[env] : "https://pccomponentes-eval.mirakl.net";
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
}
