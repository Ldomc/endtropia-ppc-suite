// Endtropia Hub — EAN / Barcode Resolution Waterfall & Validation
// Resolves channel-specific EANs with prioritized fallback and strict standard verification

export const EAN_BARCODE_REGEX = /^(?:\d{8}|\d{12}|\d{13}|\d{14})$/;

export interface ResolveEanParams {
  productEan?: string | null;
  attributes?: Record<string, unknown> | null;
  eanPriority?: string[];
  requireValidEan?: boolean;
}

export interface EanResolutionResult {
  ean: string | null;
  sourceKey: string | null;
  isValid: boolean;
  reason?: string;
}

/**
 * Clean barcode string by trimming and removing dashes or spaces.
 */
export function sanitizeBarcode(raw: unknown): string {
  if (typeof raw === "number") return String(raw).trim();
  if (typeof raw !== "string") return "";
  return raw.replace(/[\s\-_]/g, "").trim();
}

/**
 * Validates whether a barcode adheres to GTIN-8, UPC-12, EAN-13 or GTIN-14.
 */
export function isValidBarcode(barcode: string): boolean {
  return EAN_BARCODE_REGEX.test(barcode);
}

/**
 * Resolves the candidate EAN following the store's configured waterfall priority.
 */
export function resolveOfferEan(params: ResolveEanParams): EanResolutionResult {
  const {
    productEan,
    attributes = {},
    eanPriority = ["ean_pccomponentes", "ean", "global_unique_id"],
    requireValidEan = true,
  } = params;

  const safeAttrs = attributes || {};
  const channelEans = (safeAttrs.channel_eans as Record<string, unknown>) || {};
  const metaData = (safeAttrs.meta_data as Record<string, unknown>) || {};

  let candidate: string | null = null;
  let matchedKey: string | null = null;

  for (const priorityKey of eanPriority) {
    let rawValue: unknown = undefined;

    // 1. Channel-specific EAN dictionary (e.g. { "ean_pccomponentes": "..." })
    if (channelEans[priorityKey] != null) {
      rawValue = channelEans[priorityKey];
    }
    // 2. Direct attribute property
    else if (safeAttrs[priorityKey] != null) {
      rawValue = safeAttrs[priorityKey];
    }
    // 3. Meta data object
    else if (metaData[priorityKey] != null) {
      rawValue = metaData[priorityKey];
    }
    // 4. Fallback to product table's native EAN column if key is 'ean'
    else if (priorityKey === "ean" && productEan) {
      rawValue = productEan;
    }

    if (rawValue != null) {
      const sanitized = sanitizeBarcode(rawValue);
      if (sanitized.length > 0) {
        candidate = sanitized;
        matchedKey = priorityKey;
        // If it's valid, we found our top-priority barcode
        if (isValidBarcode(sanitized)) {
          return {
            ean: sanitized,
            sourceKey: priorityKey,
            isValid: true,
          };
        }
        // If not requiring strict validation, first non-empty value passes
        if (!requireValidEan) {
          return {
            ean: sanitized,
            sourceKey: priorityKey,
            isValid: true,
          };
        }
      }
    }
  }

  // Fallback to native productEan if not tested yet
  if (!candidate && productEan) {
    const sanitized = sanitizeBarcode(productEan);
    if (sanitized.length > 0) {
      candidate = sanitized;
      matchedKey = "product_ean_fallback";
      if (isValidBarcode(sanitized) || !requireValidEan) {
        return {
          ean: sanitized,
          sourceKey: matchedKey,
          isValid: true,
        };
      }
    }
  }

  if (!candidate) {
    return {
      ean: null,
      sourceKey: null,
      isValid: false,
      reason: "No EAN or barcode found in product attributes or fallback column",
    };
  }

  return {
    ean: candidate,
    sourceKey: matchedKey,
    isValid: false,
    reason: `Barcode "${candidate}" from "${matchedKey}" failed GTIN/EAN validation regex`,
  };
}
