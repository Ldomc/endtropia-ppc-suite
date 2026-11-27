// Endtropia Hub — Declarative Marketplace Channel Catalog (Single Source of Truth for UI Levels 1-3)
// Scales cleanly across Mirakl, CPC comparators, FTP feeds, and future API marketplaces

export type ChannelFamily = "mirakl" | "comparator_cpc" | "feed_ftp" | "catalog_feed" | "marketplace_api";

export type ChannelTabId = "resumen" | "publicacion" | "reglas" | "mapeo" | "rendimiento";

export interface ChannelTabDef {
  id: ChannelTabId;
  label: string;
}

export interface ChannelCatalogEntry {
  key: string;
  name: string;
  shortCode: string;
  accentClass: string;
  family: ChannelFamily;
  familyLabel: string;
  benefit: string;
  implementedInHub: boolean;
  featuredInExpand: boolean;
  moduleKeys: string[];
  tabs: ChannelTabDef[];
}

export const SUPPORT_REQUEST_EMAIL = "leo@endtropia.com";

const MIRAKL_TABS: ChannelTabDef[] = [
  { id: "resumen", label: "Resumen" },
  { id: "publicacion", label: "Publicación" },
  { id: "reglas", label: "Reglas" },
  { id: "mapeo", label: "Mapeo de estados" },
];

const IDEALO_TABS: ChannelTabDef[] = [
  { id: "resumen", label: "Resumen" },
  { id: "publicacion", label: "Publicación" },
  { id: "reglas", label: "Reglas" },
  { id: "mapeo", label: "Mapeo de estados" },
  { id: "rendimiento", label: "Rendimiento" },
];

function miraklEntry(
  key: string,
  name: string,
  shortCode: string,
  accentClass: string,
  benefit: string,
  opts: { implemented?: boolean; featured?: boolean; moduleKeys?: string[] } = {}
): ChannelCatalogEntry {
  return {
    key,
    name,
    shortCode,
    accentClass,
    family: "mirakl",
    familyLabel: "Marketplace · Mirakl",
    benefit,
    implementedInHub: opts.implemented ?? true,
    featuredInExpand: opts.featured ?? false,
    moduleKeys: opts.moduleKeys ?? [`marketplace_${key}`, `channel_${key}`],
    tabs: MIRAKL_TABS,
  };
}

export const CHANNEL_CATALOG: ChannelCatalogEntry[] = [
  {
    key: "idealo",
    name: "Idealo (CPC)",
    shortCode: "Id",
    accentClass: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    family: "comparator_cpc",
    familyLabel: "Comparador de precios",
    benefit: "Feed XML en tiempo real con Click Tracker CPC y auditoría forense de ROAS.",
    implementedInHub: true,
    featuredInExpand: false,
    moduleKeys: ["marketplace_idealo"],
    tabs: IDEALO_TABS,
  },
  miraklEntry("pccomponentes", "PcComponentes", "Pc", "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20", "Sincronización automática de ofertas, márgenes netos y stock vía Mirakl MMP."),
  miraklEntry("mediamarkt", "MediaMarkt", "MM", "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20", "Gran volumen en tecnología y electrónica con ofertas y precios tachados."),
  miraklEntry("carrefour", "Carrefour", "Cf", "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20", "Alcance masivo en España sobre el mismo motor de catálogo Mirakl."),
  miraklEntry("phonehouse", "PhoneHouse", "PH", "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20", "Catálogo nuevo y reacondicionado en España vía Mirakl MMP con IVA/REBU automático."),
  miraklEntry("worten", "Worten", "Wr", "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20", "Expansión inmediata a España y Portugal con detección automática OF61/AF01."),
  miraklEntry("elcorteingles", "El Corte Inglés", "EC", "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20", "Catálogo oficial España/Portugal sobre Mirakl con detección OF61 e IVA/REBU."),
  miraklEntry("conforama", "Conforama", "Cf2", "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20", "Marketplace by Confo con sincronización de ofertas y pedidos OR11/OR21."),
  miraklEntry("decathlon", "Decathlon", "Dc", "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20", "Marketplace europeo Decathlon vía Mirakl MMP con márgenes por categoría."),
  miraklEntry("pixmania", "Pixmania", "Px", "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/20", "Canal europeo de electrónica y reacondicionados conectado sobre Pixplace Mirakl."),
  {
    key: "kuantokusta",
    name: "KuantoKusta",
    shortCode: "KK",
    accentClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    family: "feed_ftp",
    familyLabel: "Marketplace · Feed XML",
    benefit: "Feed XML privado en tiempo real con tarifas MKP/DUO, comisión neta y mapeo estricto.",
    implementedInHub: true,
    featuredInExpand: false,
    moduleKeys: ["marketplace_kuantokusta"],
    tabs: MIRAKL_TABS,
  },
  {
    key: "google_shopping",
    name: "Google Shopping",
    shortCode: "GS",
    accentClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    family: "catalog_feed",
    familyLabel: "Feed · XML Merchant",
    benefit: "Feed XML RSS 2.0 (g:*) para Google Merchant Center con Capability URL y stock neto.",
    implementedInHub: true,
    featuredInExpand: false,
    moduleKeys: ["feed_google_shopping"],
    tabs: MIRAKL_TABS,
  },
  {
    key: "meta_catalog",
    name: "Meta Catalog",
    shortCode: "Mt",
    accentClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    family: "catalog_feed",
    familyLabel: "Feed · XML Meta",
    benefit: "Catálogo XML RSS 2.0 para Facebook e Instagram Shopping con reglas por categoría.",
    implementedInHub: true,
    featuredInExpand: false,
    moduleKeys: ["feed_meta_shop"],
    tabs: MIRAKL_TABS,
  },
  {
    key: "openai_feed",
    name: "OpenAI Product Feed",
    shortCode: "AI",
    accentClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    family: "catalog_feed",
    familyLabel: "Feed · JSONL ChatGPT",
    benefit: "Feed JSONL estructurado para ChatGPT Shopping y comercio agéntico.",
    implementedInHub: true,
    featuredInExpand: false,
    moduleKeys: ["feed_openai_shopping"],
    tabs: MIRAKL_TABS,
  },
  {
    key: "fnac",
    name: "Fnac",
    shortCode: "Fn",
    accentClass: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20",
    family: "mirakl",
    familyLabel: "Marketplace · Mirakl",
    benefit: "Audiencia especializada en electrónica, telefonía y reacondicionados.",
    implementedInHub: false,
    featuredInExpand: true,
    moduleKeys: ["channel_fnac", "marketplace_fnac"],
    tabs: MIRAKL_TABS,
  },
  {
    key: "backmarket",
    name: "BackMarket",
    shortCode: "BM",
    accentClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    family: "marketplace_api",
    familyLabel: "Marketplace · API",
    benefit: "Referente europeo para catálogo reacondicionado con mapeo por grado.",
    implementedInHub: false,
    featuredInExpand: true,
    moduleKeys: ["marketplace_backmarket"],
    tabs: MIRAKL_TABS,
  },
  {
    key: "amazon",
    name: "Amazon",
    shortCode: "Az",
    accentClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
    family: "marketplace_api",
    familyLabel: "Marketplace · API",
    benefit: "Publicación por EAN/ASIN y sincronización de stock en tiempo real.",
    implementedInHub: false,
    featuredInExpand: true,
    moduleKeys: ["marketplace_amazon"],
    tabs: MIRAKL_TABS,
  },
  {
    key: "miravia",
    name: "Miravia",
    shortCode: "Mv",
    accentClass: "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/20",
    family: "marketplace_api",
    familyLabel: "Marketplace · API",
    benefit: "Marketplace de alto crecimiento con campañas promocionales agresivas.",
    implementedInHub: false,
    featuredInExpand: false,
    moduleKeys: ["marketplace_miravia"],
    tabs: MIRAKL_TABS,
  },
  {
    key: "wallapop",
    name: "Wallapop",
    shortCode: "Wp",
    accentClass: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
    family: "marketplace_api",
    familyLabel: "Marketplace · API",
    benefit: "Salida ágil para catálogo reacondicionado y stock de alta rotación.",
    implementedInHub: false,
    featuredInExpand: false,
    moduleKeys: ["marketplace_wallapop"],
    tabs: MIRAKL_TABS,
  },
];

export function getChannelCatalogEntry(key: string): ChannelCatalogEntry | null {
  return CHANNEL_CATALOG.find((c) => c.key === key) ?? null;
}

export function getImplementedChannels(): ChannelCatalogEntry[] {
  return CHANNEL_CATALOG.filter((c) => c.implementedInHub);
}

export function isValidChannelTab(channelKey: string, tab: string | null): tab is ChannelTabId {
  if (!tab) return false;
  const entry = getChannelCatalogEntry(channelKey);
  return Boolean(entry?.tabs.some((t) => t.id === tab));
}
