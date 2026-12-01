// Endtropia Hub — OpenAI Product Feed JSONL Formatter (dedicated per doc_openia specs)

import type { NormalizedFeedItem } from "./feedFormatters.ts";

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
