// Endtropia Hub — Idealo Click Tracker, Capability URL & Forensic CPC Audit Utilities
// Bot/device/referer classification, IP hashing, anti-Open-Redirect, capability URL parser, and CSV export

import { createHash } from "node:crypto";
import type {
  IdealoClickAuditSummary,
  IdealoClickRow,
  IdealoDeviceType,
  IdealoRefererSource,
  IdealoTopProductClick,
} from "./types.ts";

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|discordbot|twitterbot|linkedinbot|pinterest|preview|curl\/|wget\/|python-requests|python-urllib|axios\/|node-fetch|undici|go-http-client|headlesschrome|phantomjs|lighthouse|uptimerobot|pingdom|datadog|idealo/i;

export const BLEEDER_MIN_CLICKS = 30;
export const BLEEDER_MIN_COST_EUR = 10;

/** Detects automated crawlers, link previews, and HEAD probes to separate billable human clicks. */
export function isLikelyBot(userAgent: string | null | undefined, method = "GET"): boolean {
  if (method.toUpperCase() === "HEAD") return true;
  const ua = (userAgent || "").trim();
  if (!ua || ua.length < 12) return true;
  return BOT_UA_PATTERN.test(ua);
}

/** Classifies referer header into real Idealo origin vs direct/manual vs external link sharing. */
export function classifyRefererSource(referer: string | null | undefined): IdealoRefererSource {
  const clean = (referer || "").trim();
  if (!clean) return "direct";
  try {
    const host = new URL(clean).hostname.toLowerCase();
    if (host === "idealo.es" || host.endsWith(".idealo.es") || /(?:^|\.)idealo\.(?:de|com|fr|it|at|co\.uk)$/.test(host)) {
      return "idealo";
    }
    return "external";
  } catch {
    return /idealo\./i.test(clean) ? "idealo" : "external";
  }
}

/** Classifies device family from User-Agent for mobile vs desktop anomaly auditing. */
export function detectDeviceType(userAgent: string | null | undefined, isBot: boolean): IdealoDeviceType {
  if (isBot) return "bot";
  const ua = (userAgent || "").toLowerCase();
  if (/ipad|tablet|playbook|silk|android(?!.*mobile)/i.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android.*mobile|windows phone|blackberry/i.test(ua)) return "mobile";
  return "desktop";
}

/** Hashes client IP with a server salt (no raw PII stored in channel_clicks). */
export function hashClickIp(ip: string | null | undefined, salt: string): string | null {
  const clean = (ip || "").trim();
  if (!clean) return null;
  return createHash("sha256").update(`${salt}:${clean}`).digest("hex").slice(0, 32);
}

/** Extracts normalized lowercase hostname without leading www. */
export function normalizeHostname(rawUrlOrDomain: string | null | undefined): string | null {
  const value = (rawUrlOrDomain || "").trim();
  if (!value) return null;
  try {
    const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const parsed = new URL(withProtocol);
    return parsed.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** Parses capability feed filename "<storeSlug>_<hash32>.xml" into slug and opaque token. */
export function parseIdealoFeedFilename(rawSegment: string): { storeSlug: string; token: string } | null {
  const clean = rawSegment.trim();
  if (!clean.toLowerCase().endsWith(".xml")) return null;
  const stem = clean.slice(0, -4);
  const sepIdx = stem.indexOf("_");
  if (sepIdx <= 0) return null;

  const storeSlug = stem.slice(0, sepIdx).toLowerCase();
  const token = stem.slice(sepIdx + 1);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(storeSlug)) return null;
  if (!/^[a-zA-Z0-9_-]{24,64}$/.test(token)) return null;

  return { storeSlug, token };
}

export interface SafeRedirectParams {
  productUrl: string | null | undefined;
  allowedDomains: Array<string | null | undefined>;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
}

/** Validates destination host against store domains (anti-Open-Redirect) and appends UTMs. */
export function buildSafeRedirectUrl(params: SafeRedirectParams): string | null {
  const raw = (params.productUrl || "").trim();
  if (!raw) return null;

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return null;
  }

  if (target.protocol !== "https:" && target.protocol !== "http:") return null;

  const targetHost = target.hostname.toLowerCase().replace(/^www\./, "");
  const allowedHosts = params.allowedDomains.map((d) => normalizeHostname(d)).filter((h): h is string => Boolean(h));
  if (allowedHosts.length === 0) return null;

  const isAllowed = allowedHosts.some((allowed) => targetHost === allowed || targetHost.endsWith(`.${allowed}`));
  if (!isAllowed) return null;

  target.searchParams.set("utm_source", params.utmSource || "idealo");
  target.searchParams.set("utm_medium", params.utmMedium || "cpc");
  target.searchParams.set("utm_campaign", params.utmCampaign || "idealo");
  if (params.utmContent) target.searchParams.set("utm_content", params.utmContent);

  return target.toString();
}

/** Pure in-memory click audit aggregator (mirrors PostgreSQL get_channel_click_audit RPC for unit tests). */
export function aggregateClickAudit(rows: IdealoClickRow[]): IdealoClickAuditSummary {
  let totalClicks = 0, billableClicks = 0, botClicks = 0, duplicateClicks = 0;
  let suspiciousBurstClicks = 0, suspiciousBurstCostEur = 0;
  let outOfStockClicks = 0, outOfStockCostEur = 0;
  let idealoRefererClicks = 0, nonIdealoRefererClicks = 0;
  let mobileClicks = 0, desktopClicks = 0;
  let estimatedCostEur = 0, grossCostEur = 0;

  const byProduct = new Map<string, IdealoTopProductClick>();

  for (const row of rows) {
    const cpc = Number(row.cpc_eur) || 0;
    totalClicks += 1;
    grossCostEur += cpc;

    const isBot = Boolean(row.is_bot);
    const isDup = !isBot && Boolean(row.is_duplicate);
    const isBurst = !isBot && !isDup && Boolean(row.is_suspicious_burst);
    const isOos = row.stock_at_click != null && row.stock_at_click <= 0;

    if (row.referer_source === "idealo") idealoRefererClicks += 1;
    else nonIdealoRefererClicks += 1;
    if (row.device_type === "mobile" || row.device_type === "tablet") mobileClicks += 1;
    else if (row.device_type === "desktop") desktopClicks += 1;

    if (isBot) botClicks += 1;
    else if (isDup) duplicateClicks += 1;
    else if (isBurst) {
      suspiciousBurstClicks += 1;
      suspiciousBurstCostEur += cpc;
    } else {
      billableClicks += 1;
      estimatedCostEur += cpc;
      if (isOos) {
        outOfStockClicks += 1;
        outOfStockCostEur += cpc;
      }
    }

    const key = row.product_id || row.sku || "unknown";
    const cur = byProduct.get(key) || {
      productId: row.product_id,
      sku: row.sku || "—",
      title: row.product_title || row.sku || "Producto sin título",
      totalClicks: 0, billableClicks: 0, botClicks: 0, duplicateClicks: 0,
      burstClicks: 0, outOfStockClicks: 0, estimatedCostEur: 0,
      ordersCount: 0, revenueEur: 0, isBleeder: false,
    };

    cur.totalClicks += 1;
    if (isBot) cur.botClicks += 1;
    else if (isDup) cur.duplicateClicks += 1;
    else if (isBurst) cur.burstClicks += 1;
    else {
      cur.billableClicks += 1;
      cur.estimatedCostEur = Math.round((cur.estimatedCostEur + cpc) * 10000) / 10000;
      if (isOos) cur.outOfStockClicks += 1;
    }
    byProduct.set(key, cur);
  }

  const allProducts = Array.from(byProduct.values())
    .map((p) => {
      const cost = Math.round(p.estimatedCostEur * 100) / 100;
      const isBleeder = p.ordersCount === 0 && (p.billableClicks >= BLEEDER_MIN_CLICKS || cost >= BLEEDER_MIN_COST_EUR);
      return { ...p, estimatedCostEur: cost, isBleeder };
    })
    .sort((a, b) => b.billableClicks - a.billableClicks || b.totalClicks - a.totalClicks);

  return {
    totalClicks, billableClicks, botClicks, duplicateClicks,
    suspiciousBurstClicks,
    suspiciousBurstCostEur: Math.round(suspiciousBurstCostEur * 100) / 100,
    outOfStockClicks,
    outOfStockCostEur: Math.round(outOfStockCostEur * 100) / 100,
    idealoRefererClicks, nonIdealoRefererClicks, mobileClicks, desktopClicks,
    estimatedCostEur: Math.round(estimatedCostEur * 100) / 100,
    grossCostEur: Math.round(grossCostEur * 100) / 100,
    avgCpcEur: billableClicks > 0 ? Math.round((estimatedCostEur / billableClicks) * 10000) / 10000 : 0,
    attributedOrders: 0,
    attributedRevenueEur: 0,
    bleederCount: allProducts.filter((p) => p.isBleeder).length,
    totalProducts: allProducts.length,
    topProducts: allProducts.slice(0, 25),
    dailyBreakdown: [],
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Builds semicolon-delimited UTF-8 CSV for auditing Idealo CPC clicks & ROAS against monthly invoices. */
export function buildClickAuditCsv(products: IdealoTopProductClick[]): string {
  const header =
    "Producto;SKU;Clics Brutos;Clics Facturables;Bots;Duplicados;Rafagas IP;Clics Stock 0;Coste Estimado EUR;Pedidos;Ventas EUR;ROAS;Sangrador";
  const lines = products.map((p) => {
    const roas = p.estimatedCostEur > 0 ? (p.revenueEur / p.estimatedCostEur).toFixed(2) : "0.00";
    return [
      escapeCsvCell(p.title),
      escapeCsvCell(p.sku),
      p.totalClicks,
      p.billableClicks,
      p.botClicks,
      p.duplicateClicks,
      p.burstClicks,
      p.outOfStockClicks,
      p.estimatedCostEur.toFixed(2),
      p.ordersCount,
      p.revenueEur.toFixed(2),
      roas,
      p.isBleeder ? "SI" : "NO",
    ].join(";");
  });
  return `\uFEFF${[header, ...lines].join("\r\n")}`;
}
