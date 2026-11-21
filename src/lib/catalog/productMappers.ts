import { computeProductContentHash } from "./contentHash.ts";

export interface RawWooCatalogItem {
  woo_product_id: number | string;
  parent_id?: number | string | null;
  product_type?: string;
  sku?: string | null;
  ean?: string | null;
  title: string;
  slug?: string | null;
  product_url?: string | null;
  description?: string | null;
  short_description?: string | null;
  brand?: string | null;
  condition?: string;
  regular_price?: number | string;
  sale_price?: number | string | null;
  stock_quantity?: number | string;
  stock_status?: string;
  status?: string;
  vat_type?: string;
  image_url?: string | null;
  gallery_urls?: string[];
  categories?: Array<{ id: number; name: string; slug: string; parent?: number }>;
  channel_eans?: Record<string, string>;
  attributes?: Record<string, unknown>;
}

export interface SanitizedProductPayload {
  woo_product_id: number;
  parent_id: number | null;
  product_type: "simple" | "variable" | "variation";
  sku: string;
  ean: string | null;
  title: string;
  slug: string;
  product_url: string | null;
  description: string;
  short_description: string;
  brand: string | null;
  condition: "new" | "refurbished";
  regular_price: number;
  sale_price: number | null;
  stock_quantity: number;
  stock_status: "instock" | "outofstock" | "onbackorder";
  status: "publish" | "draft" | "pending" | "private";
  vat_type: string;
  image_url: string | null;
  gallery_urls: string[];
  attributes: Record<string, unknown>;
  content_hash: string;
}

export function sanitizeCatalogItem(raw: RawWooCatalogItem): SanitizedProductPayload {
  const wooId = Number(raw.woo_product_id);
  const rawSku = raw.sku != null ? String(raw.sku).trim() : "";
  const sku = rawSku.length > 0 ? rawSku : `WC-${wooId}`;

  const cleanTitle = (raw.title || `Producto #${wooId}`)
    .replace(/<[^>]*>?/gm, "")
    .trim();

  const regPrice = Math.max(0, Number(raw.regular_price) || 0);
  const saleRaw = raw.sale_price != null && raw.sale_price !== "" ? Number(raw.sale_price) : null;
  const salePrice = saleRaw !== null && saleRaw > 0 && saleRaw < regPrice ? saleRaw : null;

  const stockQty = Math.max(0, Math.floor(Number(raw.stock_quantity) || 0));
  const rawStockStatus = (raw.stock_status || (stockQty > 0 ? "instock" : "outofstock")).toLowerCase();
  const stockStatus =
    rawStockStatus === "outofstock" || rawStockStatus === "onbackorder"
      ? rawStockStatus
      : "instock";

  const rawStatus = (raw.status || "publish").toLowerCase();
  const status =
    rawStatus === "draft" || rawStatus === "pending" || rawStatus === "private"
      ? rawStatus
      : "publish";

  const rawCondition = (raw.condition || "new").toLowerCase();
  const condition = rawCondition === "refurbished" ? "refurbished" : "new";

  const rawType = (raw.product_type || "simple").toLowerCase();
  const productType =
    rawType === "variable" || rawType === "variation" ? rawType : "simple";

  const parentId = raw.parent_id != null && Number(raw.parent_id) > 0 ? Number(raw.parent_id) : null;

  const contentHash = computeProductContentHash({
    regular_price: regPrice,
    sale_price: salePrice,
    stock_quantity: stockQty,
    status,
  });

  return {
    woo_product_id: wooId,
    parent_id: parentId,
    product_type: productType,
    sku,
    ean: raw.ean != null && String(raw.ean).trim() !== "" ? String(raw.ean).trim() : null,
    title: cleanTitle,
    slug: raw.slug ? String(raw.slug).trim() : `p-${wooId}`,
    product_url: raw.product_url ? String(raw.product_url) : null,
    description: raw.description ? String(raw.description) : "",
    short_description: raw.short_description ? String(raw.short_description) : "",
    brand: raw.brand ? String(raw.brand).trim() : null,
    condition,
    regular_price: regPrice,
    sale_price: salePrice,
    stock_quantity: stockQty,
    stock_status: stockStatus,
    status,
    vat_type: raw.vat_type || "standard",
    image_url: raw.image_url ? String(raw.image_url) : null,
    gallery_urls: Array.isArray(raw.gallery_urls) ? raw.gallery_urls.filter((u) => typeof u === "string") : [],
    attributes: {
      ...(raw.attributes && typeof raw.attributes === "object" ? raw.attributes : {}),
      ...(Array.isArray(raw.categories) ? { categories: raw.categories } : {}),
      ...(raw.channel_eans && typeof raw.channel_eans === "object" ? { channel_eans: raw.channel_eans } : {}),
    },
    content_hash: contentHash,
  };
}
