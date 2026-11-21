import { createHash } from "node:crypto";

export interface HashableProductData {
  regular_price: number | string;
  sale_price: number | string | null;
  stock_quantity: number;
  status: string;
}

export function computeProductContentHash(data: HashableProductData): string {
  const reg = Number(data.regular_price || 0).toFixed(2);
  const sale =
    data.sale_price != null && data.sale_price !== ""
      ? Number(data.sale_price).toFixed(2)
      : "";
  const stock = Math.max(0, Math.floor(Number(data.stock_quantity) || 0)).toString();
  const status = (data.status || "publish").trim().toLowerCase();

  const canonical = `reg:${reg}|sale:${sale}|stock:${stock}|status:${status}`;
  return createHash("sha256").update(canonical).digest("hex");
}
