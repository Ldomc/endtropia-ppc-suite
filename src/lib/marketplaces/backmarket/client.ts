// Endtropia Hub — BackMarket HTTP API Client (/ws/listings, /ws/tasks, /ws/orders)
// Per-store credentials only; never stores or defaults to real API keys

export interface BackMarketClientOptions {
  apiKey: string;
  userAgent?: string;
  baseUrl?: string;
  timeoutMs?: number;
}

export interface BackMarketRawOrderLine {
  id?: number | string;
  listing?: string;
  product?: string;
  product_title?: string;
  quantity?: number;
  price?: string | number;
  state?: number;
}

export interface BackMarketRawAddress {
  first_name?: string;
  last_name?: string;
  company?: string;
  street?: string;
  street2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  phone?: string;
  email?: string;
  customer_id_number?: string;
}

export interface BackMarketRawOrder {
  order_id?: number | string;
  state?: number;
  currency?: string;
  price?: string | number;
  date_creation?: string;
  payment_method?: string;
  shipper_display?: string;
  tracking_number?: string;
  tracking_url?: string;
  billing_address?: BackMarketRawAddress | null;
  shipping_address?: BackMarketRawAddress | null;
  orderlines?: BackMarketRawOrderLine[] | null;
}

const DEFAULT_BACKMARKET_BASE_URL = "https://www.backmarket.fr";
const MAX_ORDER_PAGES = 5;

export function buildBackMarketAuthHeader(rawKey: string): string {
  const trimmed = rawKey.trim();
  if (!trimmed) throw new Error("Falta la clave API (Authorization Basic) de BackMarket.");
  return /^Basic\s+/i.test(trimmed) ? trimmed : `Basic ${trimmed}`;
}

export class BackMarketClient {
  private readonly authHeader: string;
  private readonly userAgent: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(options: BackMarketClientOptions) {
    this.authHeader = buildBackMarketAuthHeader(options.apiKey);
    this.userAgent = options.userAgent?.trim() || "EndtropiaHub/1.0";
    this.baseUrl = (options.baseUrl ?? DEFAULT_BACKMARKET_BASE_URL).replace(/\/+$/, "");
    this.timeoutMs = options.timeoutMs ?? 20_000;
  }

  private headers(acceptLanguage?: string): Record<string, string> {
    const h: Record<string, string> = {
      Authorization: this.authHeader,
      "User-Agent": this.userAgent,
      Accept: "application/json",
    };
    if (acceptLanguage) h["Accept-Language"] = acceptLanguage;
    return h;
  }

  async uploadListingsCsv(marketCode: string, csv: string): Promise<{ taskId: string }> {
    const res = await fetch(`${this.baseUrl}/ws/listings`, {
      method: "POST",
      headers: { ...this.headers(marketCode), "Content-Type": "application/json" },
      body: JSON.stringify({
        catalog: csv,
        quotechar: '"',
        delimiter: ";",
        encoding: "utf-8",
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      throw new Error(
        `BackMarket POST /ws/listings (${marketCode}) [HTTP ${res.status}]: ${JSON.stringify(data).slice(0, 250)}`
      );
    }

    const taskId = String(data.bodymessage ?? data.task_id ?? data.id ?? "").trim();
    if (!taskId) {
      throw new Error(`BackMarket (${marketCode}) no devolvió taskId en /ws/listings.`);
    }
    return { taskId };
  }

  async getTaskStatus(taskId: string, marketCode = "es-es"): Promise<{ taskId: string; status: string }> {
    const res = await fetch(`${this.baseUrl}/ws/tasks/${encodeURIComponent(taskId)}`, {
      method: "GET",
      headers: this.headers(marketCode),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      throw new Error(`BackMarket GET /ws/tasks/${taskId} [HTTP ${res.status}]`);
    }
    const rawStatus = String(data.status ?? data.state ?? "PENDING").toUpperCase();
    return { taskId, status: rawStatus };
  }

  async getOrders(dateCreation: string): Promise<BackMarketRawOrder[]> {
    const collected: BackMarketRawOrder[] = [];
    const seen = new Set<string>();
    const firstUrl = new URL("/ws/orders", this.baseUrl);
    firstUrl.searchParams.set("date_creation", dateCreation);

    let nextUrl: string | null = firstUrl.toString();
    for (let page = 0; nextUrl && page < MAX_ORDER_PAGES; page += 1) {
      const res = await fetch(nextUrl, {
        method: "GET",
        headers: this.headers(),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`BackMarket GET /ws/orders [HTTP ${res.status}]: ${text.slice(0, 250)}`);
      }
      const body = (await res.json()) as { results?: BackMarketRawOrder[]; next?: string | null };
      for (const order of body.results ?? []) {
        const id = String(order.order_id ?? "").trim();
        if (id && seen.has(id)) continue;
        if (id) seen.add(id);
        collected.push(order);
      }
      nextUrl = typeof body.next === "string" && body.next.startsWith(this.baseUrl) ? body.next : null;
    }
    return collected;
  }

  async acceptOrderLine(orderId: string, sku: string): Promise<void> {
    const numericId = Number(orderId);
    const res = await fetch(`${this.baseUrl}/ws/orders/${encodeURIComponent(orderId)}/`, {
      method: "POST",
      headers: { ...this.headers(), "Content-Type": "application/json" },
      body: JSON.stringify({
        order_id: Number.isFinite(numericId) ? numericId : orderId,
        new_state: 2,
        sku,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`BackMarket accept order ${orderId} [HTTP ${res.status}]: ${text.slice(0, 250)}`);
    }
  }
}
