// Endtropia Hub — WooCommerce Order Injector (via Endtropia Connector v3.6.0) & Optional Store Telegram Alert
// Uses SSRF guard + x-feed-secret + X-Sync-Origin: hub (zero Woo REST ck_/cs_ keys required)

import { assertSafeExternalUrl } from "@/lib/stores/urlSafety";
import type { WooCreateOrderPayload, WooUpdatedStockItem } from "./types";

export interface WooOrderInjectResult {
  wooOrderId: number;
  duplicate: boolean;
  updatedStocks?: WooUpdatedStockItem[];
}

export async function injectOrderIntoWooCommerce(params: {
  wooBaseUrl: string;
  wooFeedSecret: string;
  payload: WooCreateOrderPayload;
  timeoutMs?: number;
}): Promise<WooOrderInjectResult> {
  const urlCheck = await assertSafeExternalUrl(params.wooBaseUrl);
  if (!urlCheck.ok) {
    throw new Error(`URL de WooCommerce bloqueada por seguridad: ${urlCheck.error}`);
  }

  const endpoint = new URL(
    "/wp-json/endtropia/v1/order-create",
    urlCheck.url.origin
  ).toString();

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-feed-secret": params.wooFeedSecret,
      "X-Sync-Origin": "hub",
    },
    body: JSON.stringify(params.payload),
    signal: AbortSignal.timeout(params.timeoutMs ?? 15000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `WooCommerce order-create falló [HTTP ${res.status}]: ${errText.slice(0, 260)}`
    );
  }

  const json = (await res.json()) as {
    success?: boolean;
    order_id?: number | string;
    duplicate?: boolean;
    updated_stocks?: Array<{ woo_product_id?: unknown; stock_quantity?: unknown }>;
    error?: string;
  };

  const wooOrderId = Number(json.order_id ?? 0);
  if (!Number.isInteger(wooOrderId) || wooOrderId <= 0) {
    throw new Error(json.error || "WooCommerce no devolvió un order_id válido.");
  }

  const updatedStocks: WooUpdatedStockItem[] = Array.isArray(json.updated_stocks)
    ? json.updated_stocks
        .map((s) => ({
          woo_product_id: Number(s?.woo_product_id ?? 0),
          stock_quantity: Math.max(0, Math.floor(Number(s?.stock_quantity ?? 0))),
        }))
        .filter((s) => Number.isInteger(s.woo_product_id) && s.woo_product_id > 0 && Number.isFinite(s.stock_quantity))
    : [];

  return { wooOrderId, duplicate: Boolean(json.duplicate), updatedStocks };
}

/** Sends an optional Telegram alert using per-store bot token (fallback to global TELEGRAM_BOT_TOKEN). */
export async function sendOptionalStoreTelegramAlert(params: {
  storeBotToken: string | null | undefined;
  chatId: string | null | undefined;
  htmlText: string;
}): Promise<boolean> {
  const botToken = (params.storeBotToken || process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatId = (params.chatId || "").trim();
  if (!botToken || !chatId) return false;

  try {
    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        parse_mode: "HTML",
        text: params.htmlText,
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error("[marketplace-orders] Telegram alert rejected:", res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error(
      "[marketplace-orders] Telegram alert error:",
      err instanceof Error ? err.message : "unknown"
    );
    return false;
  }
}
