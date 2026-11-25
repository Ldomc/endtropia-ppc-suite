// Endtropia Hub — Idealo Click Tracker, Capability URL & CPC Audit Pure Utilities
// Bot detection, IP hashing, anti-Open-Redirect validation, capability URL parser, and CSV export

import { createHash } from "node:crypto";
import type { IdealoClickAuditSummary, IdealoClickRow, IdealoTopProductClick } from "./types.ts";

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|discordbot|twitterbot|linkedinbot|pinterest|preview|curl\/|wget\/|python-requests|python-urllib|axios\/|node-fetch|undici|go-http-client|headlesschrome|phantomjs|lighthouse|uptimerobot|pingdom|datadog|idealo/i;

/** Detects automated crawlers, link previews, and HEAD probes to separate billable human clicks. */
export function isLikelyBot(userAgent: string | null | undefined, method = "GET"): boolean {
  if (method.toUpperCase() === "HEAD") return true;
  const ua = (userAgent || "").trim();
  if (!ua || ua.length < 12) return true;
  return BOT_UA_PATTERN.test(ua);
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

/**
 * Parses a capability feed filename "<storeSlug>_<hash32>.xml" into slug and opaque token.
 * Rejects malformed slugs or weak/short tokens to block tenant enumeration.
 */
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

/**
 * Validates that the destination URL belongs to one of the store's authorized domains
 * (preventing Open Redirect) and appends attribution UTM parameters cleanly.
 */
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
  const allowedHosts = params.allowedDomains
    .map((d) => normalizeHostname(d))
    .filter((h): h is string => Boolean(h));

  if (allowedHosts.length === 0) return null;

  const isAllowed = allowedHosts.some((allowed) => targetHost === allowed || targetHost.endsWith(`.${allowed}`));
  if (!isAllowed) return null;

  target.searchParams.set("utm_source", params.utmSource || "idealo");
  target.searchParams.set("utm_medium", params.utmMedium || "cpc");
  target.searchParams.set("utm_campaign", params.utmCampaign || "idealo");
  if (params.utmContent) target.searchParams.set("utm_content", params.utmContent);

  return target.toString();
}

/** Aggregates channel_clicks rows into CPC audit KPIs and top-clicked products. */
export function aggregateClickAudit(rows: IdealoClickRow[]): IdealoClickAuditSummary {
  let totalClicks = 0;
  let billableClicks = 0;
  let botClicks = 0;
  let duplicateClicks = 0;
  let estimatedCostEur = 0;
  let grossCostEur = 0;

  const byProduct = new Map<string, IdealoTopProductClick>();

  for (const row of rows) {
    const cpc = Number(row.cpc_eur) || 0;
    totalClicks += 1;
    grossCostEur += cpc;

    const isBot = Boolean(row.is_bot);
    const isDup = !isBot && Boolean(row.is_duplicate);

    if (isBot) botClicks += 1;
    else if (isDup) duplicateClicks += 1;
    else {
      billableClicks += 1;
      estimatedCostEur += cpc;
    }

    const key = row.product_id || row.sku || "unknown";
    const current = byProduct.get(key) || {
      productId: row.product_id,
      sku: row.sku || "—",
      title: row.product_title || row.sku || "Producto sin título",
      totalClicks: 0,
      billableClicks: 0,
      botClicks: 0,
      duplicateClicks: 0,
      estimatedCostEur: 0,
    };

    current.totalClicks += 1;
    if (isBot) current.botClicks += 1;
    else if (isDup) current.duplicateClicks += 1;
    else {
      current.billableClicks += 1;
      current.estimatedCostEur = Math.round((current.estimatedCostEur + cpc) * 10000) / 10000;
    }
    byProduct.set(key, current);
  }

  const allProducts = Array.from(byProduct.values())
    .sort((a, b) => b.billableClicks - a.billableClicks || b.totalClicks - a.totalClicks)
    .map((p) => ({ ...p, estimatedCostEur: Math.round(p.estimatedCostEur * 100) / 100 }));

  return {
    totalClicks,
    billableClicks,
    botClicks,
    duplicateClicks,
    estimatedCostEur: Math.round(estimatedCostEur * 100) / 100,
    grossCostEur: Math.round(grossCostEur * 100) / 100,
    avgCpcEur: billableClicks > 0 ? Math.round((estimatedCostEur / billableClicks) * 10000) / 10000 : 0,
    totalProducts: allProducts.length,
    topProducts: allProducts.slice(0, 25),
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Builds semicolon-delimited UTF-8 CSV for auditing Idealo CPC clicks against monthly invoices. */
export function buildClickAuditCsv(products: IdealoTopProductClick[]): string {
  const header = "Producto;SKU;Clics Brutos;Clics Facturables;Bots;Duplicados;Coste Estimado EUR";
  const lines = products.map((p) =>
    [
      escapeCsvCell(p.title),
      escapeCsvCell(p.sku),
      p.totalClicks,
      p.billableClicks,
      p.botClicks,
      p.duplicateClicks,
      p.estimatedCostEur.toFixed(2),
    ].join(";")
  );
  return `\uFEFF${[header, ...lines].join("\r\n")}`;
}
