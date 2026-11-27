// Endtropia Hub — Mirakl Offer CSV Profile Headers & Row Formatters
// Keeps standard (8-col), mediamarkt (11/12-col + dual_strike), and es_fiscal (10-col) decoupled

import type { MiraklCsvProfile } from "../registry.ts";
import { escapeCsvField } from "./offerHelpers.ts";

export interface FormatMiraklCsvRowParams {
  csvProfile: MiraklCsvProfile;
  includeDiscountColumn: boolean;
  offerSku: string;
  productId: string;
  price: string;
  discountPrice: string;
  quantity: number;
  stateCode: number;
  leadtime: number;
  canon: string;
  tipoIva: "0" | "21";
  strikePriceType: string;
}

/** Returns the exact CRLF-terminated Mirakl CSV header for the active channel profile. */
export function getMiraklCsvHeader(
  csvProfile: MiraklCsvProfile,
  includeDiscountColumn: boolean
): string {
  if (csvProfile === "mediamarkt") {
    return includeDiscountColumn
      ? "sku;product-id;product-id-type;price;discount-price;quantity;state;leadtime-to-ship;canon;tipo-iva;strike-price-type;update-delete\r\n"
      : "sku;product-id;product-id-type;price;quantity;state;leadtime-to-ship;canon;tipo-iva;strike-price-type;update-delete\r\n";
  }
  if (csvProfile === "es_fiscal") {
    return "sku;product-id;product-id-type;price;quantity;state;leadtime-to-ship;canon;tipo-iva;update-delete\r\n";
  }
  return "sku;product-id;product-id-type;price;quantity;state-code;update-delete;leadtime-to-ship\r\n";
}

/** Formats a single semicolon-delimited Mirakl offer row according to the channel CSV profile. */
export function formatMiraklCsvRow(params: FormatMiraklCsvRowParams): string {
  const {
    csvProfile,
    includeDiscountColumn,
    offerSku,
    productId,
    price,
    discountPrice,
    quantity,
    stateCode,
    leadtime,
    canon,
    tipoIva,
    strikePriceType,
  } = params;

  const sku = escapeCsvField(offerSku);
  const ean = escapeCsvField(productId);
  const formattedPrice = escapeCsvField(price);

  if (csvProfile === "mediamarkt") {
    const base = [sku, ean, "EAN", formattedPrice];
    if (includeDiscountColumn) base.push(escapeCsvField(discountPrice));
    base.push(
      String(quantity),
      String(stateCode),
      String(leadtime),
      canon,
      tipoIva,
      escapeCsvField(strikePriceType),
      "update"
    );
    return base.join(";");
  }

  if (csvProfile === "es_fiscal") {
    return [sku, ean, "EAN", formattedPrice, quantity, stateCode, leadtime, canon, tipoIva, "update"].join(";");
  }

  return [sku, ean, "EAN", formattedPrice, quantity, stateCode, "update", leadtime].join(";");
}
