// Endtropia Hub — BackMarket Multi-Market 20-Column Offer CSV Builder
// Strict pa_estado mapping, net commission gross-up, stock reservations & localized EU enums

import { buildCategoryHierarchyIndex, getProductCategoryLayers, type StoreCategoryNode } from "../mirakl/categoryTree.ts";
import { resolveOfferEan } from "../mirakl/eanWaterfall.ts";
import { escapeCsvField, isProductInCategoryFilter, resolveCategoryMarkupPct, resolveConditionStateCode } from "../mirakl/offerHelpers.ts";
import { calculateOfferPrice } from "../mirakl/pricing.ts";
import {
  BACKMARKET_CATEGORY_RULES,
  BACKMARKET_VALID_STATE_CODES,
  type BackMarketCode,
  type BackMarketConfigInput,
  type BackMarketSyncSummary,
} from "./types.ts";

export const BACKMARKET_CSV_HEADERS = [
  "ean", "category_id", "title", "description", "brand", "price_new", "weight", "image1",
  "color", "sim_lock", "screen_size", "model", "storage", "memory", "dual_sim", "network",
  "sku", "quantity", "price", "state",
] as const;

export interface BackMarketProductItem {
  id: string;
  woo_product_id: number;
  sku: string | null;
  ean: string | null;
  title: string;
  description?: string | null;
  short_description?: string | null;
  brand?: string | null;
  image_url?: string | null;
  product_type: "simple" | "variable" | "variation";
  regular_price: number;
  sale_price: number | null;
  stock_quantity: number;
  stock_status: "instock" | "outofstock" | "onbackorder";
  status: "publish" | "draft" | "pending" | "private";
  attributes: Record<string, unknown>;
}

export interface BackMarketOverrideItem {
  product_id: string;
  custom_title?: string | null;
  custom_price: number | null;
  safety_stock: number;
  publish_status: "published" | "paused" | "excluded";
}

export interface BackMarketProductError {
  productId: string;
  sku: string;
  title: string;
  reason: string;
}

interface MarketEnumSet {
  simLock: string;
  tabletNoSim: string;
  dualSim: string;
  network: string;
}

const MARKET_ENUMS: Record<string, MarketEnumSet> = {
  "es-es": { simLock: "Libre", tabletNoSim: "Sin ranura para tarjeta SIM", dualSim: "SIM física + eSIM", network: "5G" },
  "fr-fr": { simLock: "Débloqué", tabletNoSim: "Sans emplacement pour carte SIM", dualSim: "Carte SIM physique + eSIM", network: "5G" },
  "fr-be": { simLock: "Débloqué", tabletNoSim: "Sans emplacement pour carte SIM", dualSim: "Carte SIM physique + eSIM", network: "5G" },
  "de-de": { simLock: "Ohne Vertrag", tabletNoSim: "Ohne SIM-Karten-Slot", dualSim: "Physische SIM + eSIM", network: "WLAN + 5G" },
  "de-at": { simLock: "Ohne Vertrag", tabletNoSim: "Ohne SIM-Karten-Slot", dualSim: "Physische SIM + eSIM", network: "WLAN + 5G" },
  "it-it": { simLock: "Sbloccato", tabletNoSim: "Senza slot per scheda SIM", dualSim: "SIM fisica + eSIM", network: "5G" },
  "pt-pt": { simLock: "Desbloqueado", tabletNoSim: "Sem ranhura para cartão SIM", dualSim: "SIM físico + eSIM", network: "5G" },
  "nl-nl": { simLock: "Simlockvrij", tabletNoSim: "Geen simkaartslot", dualSim: "Fysieke simkaart + eSIM", network: "5G" },
  "sk-sk": { simLock: "Neblokovaný", tabletNoSim: "Bez slotu na SIM kartu", dualSim: "Fyzická karta SIM + eSIM", network: "5G" },
};
const DEFAULT_ENUM: MarketEnumSet = { simLock: "Unlocked", tabletNoSim: "No SIM card slot", dualSim: "Physical SIM + eSIM", network: "5G" };

function normText(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function readAttr(attrs: Record<string, unknown>, key: string): string {
  const direct = attrs[key] ?? attrs[key.replace(/^pa_/, "")];
  if (direct != null && String(direct).trim()) return String(direct).trim();
  const list = Array.isArray(attrs.attributes) ? (attrs.attributes as Array<{ slug?: string; name?: string; options?: unknown[] }>) : [];
  const found = list.find((a) => a.slug === key || a.name === key);
  return found?.options?.[0] != null ? String(found.options[0]).trim() : "";
}

export function resolveBackMarketCategoryId(
  attrs: Record<string, unknown>,
  brand: string,
  title: string,
  overrides: Record<string, string>,
  hierarchyIndex: ReturnType<typeof buildCategoryHierarchyIndex>
): string | null {
  if (Object.keys(overrides).length > 0) {
    for (const layer of getProductCategoryLayers(attrs, hierarchyIndex)) {
      for (const [key, catId] of Object.entries(overrides)) {
        if (layer.has(key.trim().toLowerCase()) && catId.trim()) return catId.trim();
      }
    }
  }
  const haystack = normText([readAttr(attrs, "pa_categoria"), brand, title].filter(Boolean).join(" "));
  if (!haystack) return null;
  for (const rule of BACKMARKET_CATEGORY_RULES) {
    if (rule.patterns.some((p) => haystack.includes(p))) return rule.categoryId;
  }
  return null;
}

function buildDescription(p: BackMarketProductItem, title: string, brand: string): string {
  const raw = String(p.description || p.short_description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (raw) return raw.slice(0, 1000);
  const attrs = p.attributes || {};
  const specs: string[] = [];
  for (const [label, slug] of [
    ["Almacenamiento", "pa_almacenamiento"], ["RAM", "pa_ram"], ["Pantalla", "pa_pantalla"],
    ["CPU", "CPU Modelo"], ["SO", "SO"], ["Batería", "Batería"], ["Redes", "Redes"],
  ] as const) {
    const val = readAttr(attrs, slug);
    if (val) specs.push(`${label}: ${val}`);
  }
  const intro = [readAttr(attrs, "pa_categoria") || brand || title, readAttr(attrs, "pa_estado") ? `Reacondicionado ${readAttr(attrs, "pa_estado")}.` : ""]
    .filter(Boolean).join(" ");
  return [intro, specs.length > 0 ? `${specs.join(". ")}.` : ""].filter(Boolean).join(" ").slice(0, 1000);
}

interface PreparedOfferRow {
  productId: string;
  ean: string;
  categoryId: string;
  title: string;
  description: string;
  brand: string;
  baseOfferEur: number;
  basePvpEur: number;
  weightG: number;
  image1: string;
  color: string;
  screenSize: string;
  model: string;
  storage: string;
  memory: string;
  customNetwork: string;
  sku: string;
  quantity: number;
  stateCode: number;
}

export function buildBackMarketMarketCsvs(params: {
  products: BackMarketProductItem[];
  config: BackMarketConfigInput;
  overrides?: Record<string, BackMarketOverrideItem>;
  activeReservations?: Record<string, number>;
  storeCategories?: StoreCategoryNode[];
}): {
  csvByMarket: Record<string, { marketCode: BackMarketCode; csv: string; rowCount: number }>;
  summary: BackMarketSyncSummary;
  exportedProductIds: string[];
  productErrors: BackMarketProductError[];
} {
  const { products, config, overrides = {}, activeReservations = {}, storeCategories = [] } = params;
  const hierarchyIndex = buildCategoryHierarchyIndex(storeCategories);
  const summary: BackMarketSyncSummary = {
    total_products: products.length,
    exported_offers: 0,
    skipped_variable_parents: 0,
    skipped_invalid_ean: 0,
    skipped_unmapped_condition: 0,
    skipped_unmapped_category: 0,
    skipped_category_filter: 0,
    skipped_price_zero: 0,
  };
  const prepared: PreparedOfferRow[] = [];
  const productErrors: BackMarketProductError[] = [];
  const exportedProductIds: string[] = [];

  for (const p of products) {
    if (p.product_type === "variable") { summary.skipped_variable_parents = (summary.skipped_variable_parents ?? 0) + 1; continue; }
    if (p.status !== "publish") continue;

    const attrs = p.attributes || {};
    const ov = overrides[p.id];
    if (ov?.publish_status === "excluded") continue;

    if (!isProductInCategoryFilter(attrs, config.category_filter_mode, config.selected_categories, hierarchyIndex)) {
      summary.skipped_category_filter = (summary.skipped_category_filter ?? 0) + 1;
      continue;
    }

    const sku = (p.sku || String(p.woo_product_id || p.id)).trim();
    const title = (ov?.custom_title?.trim() || p.title || "").trim();
    const eanRes = resolveOfferEan({
      productEan: p.ean, attributes: attrs, eanPriority: config.ean_priority, requireValidEan: config.require_valid_ean,
    });
    if (!eanRes.ean || !eanRes.isValid) {
      summary.skipped_invalid_ean = (summary.skipped_invalid_ean ?? 0) + 1;
      productErrors.push({ productId: p.id, sku, title, reason: `[EAN] ${eanRes.reason || "EAN faltante"}` });
      continue;
    }

    const condRes = resolveConditionStateCode(attrs, config.condition_attribute, config.condition_mappings, "BackMarket");
    if (!condRes.mapped || condRes.stateCode === null || !BACKMARKET_VALID_STATE_CODES.has(condRes.stateCode)) {
      summary.skipped_unmapped_condition = (summary.skipped_unmapped_condition ?? 0) + 1;
      productErrors.push({ productId: p.id, sku, title, reason: condRes.reason || "Estado no válido para BackMarket (0,1,2,3,9)" });
      continue;
    }

    const brand = (p.brand || readAttr(attrs, "pa_marca")).trim();
    const categoryId = resolveBackMarketCategoryId(attrs, brand, title, config.extra_settings.category_id_overrides, hierarchyIndex);
    if (!categoryId) {
      summary.skipped_unmapped_category = (summary.skipped_unmapped_category ?? 0) + 1;
      productErrors.push({ productId: p.id, sku, title, reason: "Sin category_id BackMarket mapeado para este dispositivo" });
      continue;
    }

    const markupPct = resolveCategoryMarkupPct(attrs, condRes.stateCode === 9 ? 11 : condRes.stateCode, config.price_markup_pct, config.extra_settings.category_margins, hierarchyIndex);
    const offerStr = calculateOfferPrice({
      regularPrice: Number(p.regular_price || 0), salePrice: p.sale_price != null ? Number(p.sale_price) : null,
      priceStrategy: config.price_strategy, markupPct, roundStrategy: config.round_strategy, overridePrice: ov?.custom_price ?? null,
    });
    const baseOfferEur = Number(offerStr);
    if (!Number.isFinite(baseOfferEur) || baseOfferEur <= 0) {
      summary.skipped_price_zero = (summary.skipped_price_zero ?? 0) + 1;
      productErrors.push({ productId: p.id, sku, title, reason: "Precio de venta <= 0 €" });
      continue;
    }

    const netStock = Math.max(0, Number(p.stock_quantity || 0) - Number(activeReservations[p.id] || 0) - Number(ov?.safety_stock || 0));
    const quantity = ov?.publish_status === "paused" || p.stock_status === "outofstock" || netStock < config.min_stock_threshold ? 0 : netStock;
    const rawWeight = Number(attrs.weight || 0);
    const weightG = rawWeight > 0 ? Math.max(1, Math.round(rawWeight * 1000)) : config.extra_settings.default_weight_g;
    const storageRaw = readAttr(attrs, "pa_almacenamiento") || title.match(/(\d+\s*(?:GB|TB))/i)?.[1]?.replace(/\s+/g, "") || "";
    const screenRaw = readAttr(attrs, "pa_pantalla") || title.match(/(\d+[,.]?\d*)\s*(?:pulgadas|"|cm)/i)?.[1] || "";
    const description = buildDescription(p, title, brand);
    const memRaw = (readAttr(attrs, "pa_ram") || `${description} ${title}`.match(/RAM:\s*(\d+)/i)?.[1] || "8").replace(/[^\d]/g, "") || "8";

    prepared.push({
      productId: p.id, ean: eanRes.ean, categoryId, title, description, brand, baseOfferEur,
      basePvpEur: Number(p.regular_price || 0) > 0 ? Number(p.regular_price) : baseOfferEur,
      weightG, image1: (p.image_url || String(attrs.image_link || "")).trim(),
      color: readAttr(attrs, "pa_color"), screenSize: screenRaw, model: readAttr(attrs, "pa_categoria"),
      storage: storageRaw, memory: memRaw, customNetwork: readAttr(attrs, "Redes") || readAttr(attrs, "pa_redes"),
      sku, quantity, stateCode: condRes.stateCode,
    });
    exportedProductIds.push(p.id);
  }

  summary.exported_offers = prepared.length;
  summary.error_sample = productErrors.slice(0, 15).map((e) => ({ sku: e.sku, title: e.title, error: e.reason }));

  const csvByMarket: Record<string, { marketCode: BackMarketCode; csv: string; rowCount: number }> = {};
  const headerLine = BACKMARKET_CSV_HEADERS.join(";");
  for (const marketCode of config.extra_settings.markets) {
    const rate = marketCode === "sv-se" ? config.extra_settings.sek_exchange_rate : 1;
    const enums = MARKET_ENUMS[marketCode] ?? DEFAULT_ENUM;
    const lines = [headerLine];
    for (const r of prepared) {
      const simLock = r.categoryId === "559" ? enums.tabletNoSim : enums.simLock;
      const row = [
        r.ean, r.categoryId, r.title, r.description, r.brand, (r.basePvpEur * rate).toFixed(2),
        r.weightG > 0 ? String(r.weightG) : "", r.image1, r.color, simLock, r.screenSize, r.model,
        r.storage, r.memory, enums.dualSim, r.customNetwork || enums.network, r.sku, r.quantity,
        (r.baseOfferEur * rate).toFixed(2), r.stateCode,
      ].map(escapeCsvField);
      lines.push(row.join(";"));
    }
    csvByMarket[marketCode] = { marketCode, csv: lines.join("\n"), rowCount: prepared.length };
  }
  return { csvByMarket, summary, exportedProductIds, productErrors };
}
