// Endtropia Hub — BackMarket SAV / Care Folders HTTP Client (Isolated from Mirakl)
// Implements /ws/sav, /ws/sav/{id}, /ws/sav/{id}/msg and /ws/sav/{id}/note (Server-Only)

export interface BackMarketSavAttachment {
  id?: number | string;
  attachment?: string | null;
  date_creation?: string | null;
}

export interface BackMarketSavMessage {
  id?: number | string;
  message?: string | null;
  date_creation?: string | null;
  attachments?: BackMarketSavAttachment[] | null;
  initiator?: string | null;
  kind?: string | null;
  is_informative?: boolean | null;
}

export interface BackMarketSavClaim {
  id?: number | string;
  issues?: Array<{ customerIssue?: string | null; tag?: string | null }> | null;
}

export interface BackMarketSavCareFolder {
  id: number | string;
  client?: {
    id?: number | string;
    first_name?: string | null;
    last_name?: string | null;
    email?: string | null;
  } | null;
  country_code?: string | null;
  date_closed?: string | null;
  date_creation?: string | null;
  date_last_message?: string | null;
  date_modification?: string | null;
  state?: number | null;
  lines?: BackMarketSavClaim[] | null;
  messages?: BackMarketSavMessage[] | null;
  orderline?: {
    id?: number | string;
    order?: number | string | null;
  } | null;
}

export interface BackMarketSavClientOptions {
  apiKey: string;
  userAgent?: string;
  baseUrl?: string;
  timeoutMs?: number;
}

const DEFAULT_BASE_URL = "https://www.backmarket.fr";

function buildBasicAuth(rawKey: string): string {
  const trimmed = rawKey.trim();
  if (!trimmed) throw new Error("Falta la clave API (Authorization Basic) de BackMarket.");
  return /^Basic\s+/i.test(trimmed) ? trimmed : `Basic ${trimmed}`;
}

export class BackMarketSavClient {
  private readonly authHeader: string;
  private readonly userAgent: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(options: BackMarketSavClientOptions) {
    this.authHeader = buildBasicAuth(options.apiKey);
    this.userAgent = options.userAgent?.trim() || "EndtropiaHub/1.0";
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.timeoutMs = options.timeoutMs ?? 20_000;
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    return {
      Authorization: this.authHeader,
      "User-Agent": this.userAgent,
      Accept: "application/json",
      ...extra,
    };
  }

  private async requestJson<T>(url: string, init: RequestInit): Promise<T> {
    const res = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(this.timeoutMs),
      cache: "no-store",
    });

    if (res.status === 429) {
      throw new Error("BackMarket SAV rate limit (HTTP 429). Reintenta en unos segundos.");
    }
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`BackMarket SAV error (${res.status}): ${detail.slice(0, 220)}`);
    }
    return (await res.json()) as T;
  }

  /** GET /ws/sav (10 entradas/pág; tope seguro de 10 páginas = 100 carpetas por sync). */
  async listCareFolders(lastModificationDate?: string, maxPages = 10): Promise<Array<{ id: number | string }>> {
    const all: Array<{ id: number | string }> = [];
    // ponytail: tope de 10 páginas (100 carpetas) por sync para respetar el rate limit de BackMarket.
    for (let page = 1; page <= maxPages; page += 1) {
      const url = new URL("/ws/sav", this.baseUrl);
      url.searchParams.set("page", String(page));
      if (lastModificationDate) {
        url.searchParams.set("last_modification_date", lastModificationDate);
      }
      const json = await this.requestJson<{
        next?: string | null;
        results?: Array<{ id?: number | string }>;
      }>(url.toString(), { method: "GET", headers: this.headers() });

      const batch = Array.isArray(json.results) ? json.results : [];
      for (const item of batch) {
        if (item?.id !== undefined && item?.id !== null) {
          all.push({ id: item.id });
        }
      }
      if (!json.next || batch.length === 0) break;
    }
    return all;
  }

  /** GET /ws/sav/{careFolderId} */
  async getCareFolderDetails(careFolderId: string | number): Promise<BackMarketSavCareFolder> {
    return this.requestJson<BackMarketSavCareFolder>(
      `${this.baseUrl}/ws/sav/${encodeURIComponent(String(careFolderId))}`,
      { method: "GET", headers: this.headers() }
    );
  }

  /** POST /ws/sav/{careFolderId}/msg (multipart/form-data; reabre la carpeta si estaba cerrada) */
  async replyToCareFolder(
    careFolderId: string | number,
    message: string,
    files?: Array<{ name: string; type: string; buffer: ArrayBuffer }>
  ): Promise<{ id?: number | string }> {
    const form = new FormData();
    form.append("message", message);
    for (const file of files ?? []) {
      form.append("attachment", new Blob([file.buffer], { type: file.type }), file.name);
    }
    return this.requestJson<{ id?: number | string }>(
      `${this.baseUrl}/ws/sav/${encodeURIComponent(String(careFolderId))}/msg`,
      {
        method: "POST",
        headers: this.headers(),
        body: form,
      }
    );
  }

  /** POST /ws/sav/{careFolderId}/note (solo soportado para IDs >= 100_000_000 según API BackMarket) */
  async postCareFolderNote(careFolderId: string | number, note: string | null): Promise<void> {
    const numericId = Number(careFolderId);
    if (!Number.isFinite(numericId) || numericId < 100_000_000) return;

    await this.requestJson<{ note?: string }>(
      `${this.baseUrl}/ws/sav/${encodeURIComponent(String(careFolderId))}/note`,
      {
        method: "POST",
        headers: this.headers({ "Content-Type": "application/json" }),
        body: JSON.stringify({ note }),
      }
    );
  }

  /** Descarga segura de adjunto desde URL de BackMarket */
  async downloadAttachmentUrl(attachmentUrl: string, sendAuthHeader: boolean): Promise<{
    buffer: ArrayBuffer;
    contentType: string;
    contentDisposition: string | null;
  }> {
    const headers: Record<string, string> = { "User-Agent": this.userAgent };
    if (sendAuthHeader) headers.Authorization = this.authHeader;

    const res = await fetch(attachmentUrl, {
      method: "GET",
      headers,
      signal: AbortSignal.timeout(this.timeoutMs),
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`BackMarket descarga adjunto error (${res.status})`);
    }
    return {
      buffer: await res.arrayBuffer(),
      contentType: res.headers.get("content-type") || "application/octet-stream",
      contentDisposition: res.headers.get("content-disposition"),
    };
  }
}
