// Endtropia Hub — Meta Catalog XML Feed Formatter (dedicated per doc_meta specs)

import { escapeXml, type NormalizedFeedItem } from "./feedFormatters.ts";

export function renderMetaCatalogXml(
  storeName: string,
  storeUrl: string,
  channelLabel: string,
  items: NormalizedFeedItem[]
): string {
  const xmlItems = items.map((item) => {
    const availability = item.availability === "in_stock" ? "in stock" : "out of stock";
    const description =
      !item.description || item.description === item.title
        ? `${item.title} — Disponible en ${storeName}`.slice(0, 9999)
        : item.description.slice(0, 9999);
    const additionalImages = item.additionalImages.slice(0, 20).join(",");

    return [
      "    <item>",
      `      <g:id>${escapeXml(item.id.slice(0, 100))}</g:id>`,
      `      <g:title>${escapeXml(item.title.slice(0, 200))}</g:title>`,
      `      <g:description>${escapeXml(description)}</g:description>`,
      `      <g:availability>${availability}</g:availability>`,
      `      <g:condition>${item.condition}</g:condition>`,
      `      <g:price>${escapeXml(`${item.regularPrice} ${item.currency}`)}</g:price>`,
      ...(item.salePrice ? [`      <g:sale_price>${escapeXml(`${item.salePrice} ${item.currency}`)}</g:sale_price>`] : []),
      `      <g:link>${escapeXml(item.link)}</g:link>`,
      `      <g:image_link>${escapeXml(item.imageLink)}</g:image_link>`,
      ...(additionalImages ? [`      <g:additional_image_link>${escapeXml(additionalImages)}</g:additional_image_link>`] : []),
      ...(item.brand ? [`      <g:brand>${escapeXml(item.brand.slice(0, 100))}</g:brand>`] : []),
      ...(item.gtin ? [`      <g:gtin>${escapeXml(item.gtin)}</g:gtin>`] : []),
      ...(item.mpn ? [`      <g:mpn>${escapeXml(item.mpn.slice(0, 100))}</g:mpn>`] : []),
      ...(item.productType ? [`      <g:product_type>${escapeXml(item.productType)}</g:product_type>`] : []),
      ...(item.googleProductCategory ? [`      <g:google_product_category>${escapeXml(item.googleProductCategory)}</g:google_product_category>`] : []),
      `      <g:shipping>${escapeXml(`${item.shippingCountry}::Estandar:${item.shippingPrice} ${item.currency}`)}</g:shipping>`,
      "    </item>",
    ].join("\n");
  });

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
