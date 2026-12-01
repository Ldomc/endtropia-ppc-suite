// Endtropia Hub — Pure Formatters for Catalog & AI Commerce Feeds (RSS 2.0 XML & OpenAI JSONL)

import type { CatalogConditionValue } from "./types.ts";

export interface NormalizedFeedItem {
  id: string;
  title: string;
  description: string;
  link: string;
  imageLink: string;
  additionalImages: string[];
  regularPrice: string;
  salePrice: string;
  currency: string;
  availability: "in_stock" | "out_of_stock";
  inventoryQuantity: number;
  condition: CatalogConditionValue;
  brand: string;
  gtin: string;
  mpn: string;
  productType: string;
  googleProductCategory: string;
  shippingCountry: string;
  shippingPrice: string;
}

export const escapeXml = (raw: unknown): string =>
  String(raw ?? "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const stripHtml = (raw?: string | null): string =>
  raw ? raw.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim() : "";

export const sanitizeUrl = (raw?: string | null): string =>
  raw ? raw.replace(/\0/g, "").replace(/\\/g, "/").replace(/;/g, "").replace(/%2F/gi, "/").trim() : "";

export function buildUrlWithUtms(
  rawUrl: string,
  enabled: boolean,
  utm: { source: string; medium: string; campaign: string }
): string {
  if (!enabled) return rawUrl;
  try {
    const u = new URL(rawUrl);
    if (utm.source) u.searchParams.set("utm_source", utm.source);
    if (utm.medium) u.searchParams.set("utm_medium", utm.medium);
    if (utm.campaign) u.searchParams.set("utm_campaign", utm.campaign);
    return u.toString();
  } catch {
    return rawUrl;
  }
}

export function formatCategoriesBreadcrumb(attrs: Record<string, unknown>): string {
  if (!Array.isArray(attrs.categories)) return "";
  const names: string[] = [];
  for (const c of attrs.categories) {
    const name =
      typeof c === "string"
        ? c.trim()
        : c && typeof c === "object"
        ? String((c as { name?: unknown }).name ?? "").trim()
        : "";
    if (name) names.push(name);
  }
  return names.join(" > ");
}

export function renderCatalogRssXml(
  storeName: string,
  storeUrl: string,
  channelLabel: string,
  items: NormalizedFeedItem[],
  options?: { spaceAvailability?: boolean }
): string {
  const formatAvailability = (val: NormalizedFeedItem["availability"]) =>
    options?.spaceAvailability ? (val === "in_stock" ? "in stock" : "out of stock") : val;
  const xmlItems = items.map((item) =>
    [
      "    <item>",
      `      <g:id>${escapeXml(item.id)}</g:id>`,
      `      <g:title>${escapeXml(item.title)}</g:title>`,
      `      <g:description>${escapeXml(item.description)}</g:description>`,
      `      <g:link>${escapeXml(item.link)}</g:link>`,
      `      <g:image_link>${escapeXml(item.imageLink)}</g:image_link>`,
      ...item.additionalImages.map((img) => `      <g:additional_image_link>${escapeXml(img)}</g:additional_image_link>`),
      `      <g:availability>${formatAvailability(item.availability)}</g:availability>`,
      `      <g:price>${escapeXml(`${item.regularPrice} ${item.currency}`)}</g:price>`,
      ...(item.salePrice ? [`      <g:sale_price>${escapeXml(`${item.salePrice} ${item.currency}`)}</g:sale_price>`] : []),
      `      <g:condition>${item.condition}</g:condition>`,
      ...(item.brand ? [`      <g:brand>${escapeXml(item.brand)}</g:brand>`] : []),
      ...(item.gtin ? [`      <g:gtin>${escapeXml(item.gtin)}</g:gtin>`] : ["      <g:identifier_exists>no</g:identifier_exists>"]),
      ...(item.mpn ? [`      <g:mpn>${escapeXml(item.mpn)}</g:mpn>`] : []),
      ...(item.productType ? [`      <g:product_type>${escapeXml(item.productType)}</g:product_type>`] : []),
      ...(item.googleProductCategory ? [`      <g:google_product_category>${escapeXml(item.googleProductCategory)}</g:google_product_category>`] : []),
      "      <g:shipping>",
      `        <g:country>${escapeXml(item.shippingCountry)}</g:country>`,
      `        <g:price>${escapeXml(`${item.shippingPrice} ${item.currency}`)}</g:price>`,
      "      </g:shipping>",
      "    </item>",
    ].join("\n")
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">',
    "  <channel>",
    `    <title>${escapeXml(`${storeName} — ${channelLabel}`)}</title>`,
    `    <link>${escapeXml(storeUrl)}</link>`,
    `    <description>${escapeXml(`Catálogo sincronizado por Endtropia Hub (${channelLabel})`)}</description>`,
    ...xmlItems,
    "  </channel>",
    "</rss>",
  ].join("\n");
}

export function renderOpenAiJsonl(
  storeName: string,
  storeUrl: string,
  enableCheckout: boolean,
  items: NormalizedFeedItem[]
): string {
  return items
    .map((item) =>
      JSON.stringify({
        is_eligible_search: true,
        ...(enableCheckout ? { is_eligible_checkout: true } : {}),
        item_id: item.id,
        ...(item.gtin ? { gtin: item.gtin } : {}),
        ...(item.mpn && item.brand ? { mpn: item.mpn } : {}),
        title: item.title,
        description: item.description,
        url: item.link,
        condition: item.condition,
        ...(item.productType ? { product_category: item.productType } : {}),
        ...(item.brand ? { brand: item.brand } : {}),
        price: `${item.regularPrice} ${item.currency}`,
        ...(item.salePrice ? { sale_price: `${item.salePrice} ${item.currency}` } : {}),
        availability: item.availability,
        image_url: item.imageLink,
        ...(item.additionalImages.length > 0 ? { additional_image_urls: item.additionalImages } : {}),
        seller_name: storeName,
        seller_url: storeUrl,
        target_countries: [item.shippingCountry],
        store_country: item.shippingCountry,
        shipping_price: `${item.shippingPrice} ${item.currency}`,
      })
    )
    .join("\n");
}
