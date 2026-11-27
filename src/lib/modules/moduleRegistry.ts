export type ModuleCategory = "base" | "marketplace" | "operations" | "marketing";

export interface ModuleDefinition {
  key: string;
  name: string;
  description: string;
  category: ModuleCategory;
  defaultEnabled: boolean;
  implemented: boolean;
  requiresIntegration?: boolean;
  legacyKeys?: string[];
  badgeHint?: string;
}

export const MODULE_REGISTRY: Record<string, ModuleDefinition> = {
  woo_sync: {
    key: "woo_sync",
    name: "Sincronización WooCommerce",
    description: "Conexión bidireccional de catálogo, pedidos y stock en tiempo real.",
    category: "base",
    defaultEnabled: true,
    implemented: true,
    requiresIntegration: true,
  },
  marketplace_pccomponentes: {
    key: "marketplace_pccomponentes",
    name: "PcComponentes (Mirakl)",
    description: "Gestión de ofertas, stock y pedidos automáticos en PcComponentes.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
    legacyKeys: ["channel_pccomponentes"],
  },
  marketplace_mediamarkt: {
    key: "marketplace_mediamarkt",
    name: "MediaMarkt (Mirakl)",
    description: "Publicación de catálogo y sincronización con MediaMarkt Saturn.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
  },
  marketplace_worten: {
    key: "marketplace_worten",
    name: "Worten (Mirakl)",
    description: "Canal de venta en Portugal y España sobre plataforma Mirakl.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
    badgeHint: "Requiere OF61/AF01",
  },
  marketplace_carrefour: {
    key: "marketplace_carrefour",
    name: "Carrefour (Mirakl)",
    description: "Sincronización de catálogo y recepción de pedidos Carrefour.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
  },
  marketplace_phonehouse: {
    key: "marketplace_phonehouse",
    name: "PhoneHouse (Mirakl)",
    description: "Publicación de catálogo y recepción de pedidos en PhoneHouse España.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
  },
  marketplace_elcorteingles: {
    key: "marketplace_elcorteingles",
    name: "El Corte Inglés (Mirakl)",
    description: "Catálogo oficial, estados y pedidos de El Corte Inglés Marketplace.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
    badgeHint: "Requiere OF61/AF01",
  },
  marketplace_conforama: {
    key: "marketplace_conforama",
    name: "Conforama (Mirakl)",
    description: "Publicación y gestión de pedidos sobre Marketplace by Confo.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
    badgeHint: "Requiere OF61/AF01",
  },
  marketplace_decathlon: {
    key: "marketplace_decathlon",
    name: "Decathlon (Mirakl)",
    description: "Integración europea de catálogo y pedidos Decathlon Marketplace.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
    badgeHint: "Requiere OF61/AF01",
  },
  marketplace_pixmania: {
    key: "marketplace_pixmania",
    name: "Pixmania (Mirakl)",
    description: "Sincronización de ofertas y pedidos reacondicionados/nuevos en Pixmania.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
    badgeHint: "Requiere OF61/AF01",
  },
  marketplace_kuantokusta: {
    key: "marketplace_kuantokusta",
    name: "KuantoKusta (Portugal)",
    description: "Feed estructurado, comisiones DUO/MKP y recepción de pedidos KMS.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
  },
  marketplace_idealo: {
    key: "marketplace_idealo",
    name: "Idealo (CPC)",
    description: "Feed optimizado de comparación de precios con coste por clic.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
  },
  marketplace_backmarket: {
    key: "marketplace_backmarket",
    name: "BackMarket (API)",
    description: "Publicación multi-mercado CSV y gestión de pedidos reacondicionados en BackMarket.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
  },
  marketplace_wallapop: {
    key: "marketplace_wallapop",
    name: "Wallapop",
    description: "Módulo conector aislado para publicación de catálogo y chats.",
    category: "marketplace",
    defaultEnabled: false,
    implemented: false,
  },
  stock_reconciliation: {
    key: "stock_reconciliation",
    name: "Conciliación Semántica de Stock",
    description: "Detecta discrepancias de stock y atributos en títulos entre Woo y canales.",
    category: "operations",
    defaultEnabled: true,
    implemented: true,
  },
  order_auto_accept: {
    key: "order_auto_accept",
    name: "Auto-Aceptación con Reserva Atómica",
    description: "Valida inventario en milisegundos y auto-acepta ventas evitando sobreventa.",
    category: "operations",
    defaultEnabled: false,
    implemented: true,
  },
  incident_center: {
    key: "incident_center",
    name: "Centro de Incidencias & Mensajes",
    description: "Bandeja unificada de atención al cliente y reclamaciones de marketplaces.",
    category: "operations",
    defaultEnabled: false,
    implemented: false,
  },
  feed_google_shopping: {
    key: "feed_google_shopping",
    name: "Feed Google Shopping",
    description: "Feed XML RSS 2.0 (g:*) para Google Merchant Center con Capability URL privada.",
    category: "marketing",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
  },
  feed_meta_shop: {
    key: "feed_meta_shop",
    name: "Feed Meta Catalog",
    description: "Catálogo XML sincronizado para Facebook e Instagram Commerce Manager.",
    category: "marketing",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
  },
  feed_openai_shopping: {
    key: "feed_openai_shopping",
    name: "Feed OpenAI Shopping (ChatGPT)",
    description: "Feed JSONL estructurado para ChatGPT Shopping y comercio agéntico.",
    category: "marketing",
    defaultEnabled: false,
    implemented: true,
    requiresIntegration: true,
  },
  abandoned_cart: {
    key: "abandoned_cart",
    name: "Recuperación de Carritos",
    description: "Detección y avisos de carritos abandonados con productos en stock.",
    category: "marketing",
    defaultEnabled: false,
    implemented: false,
  },
  post_purchase_reviews: {
    key: "post_purchase_reviews",
    name: "Reseñas Post-Compra",
    description: "Solicitud automatizada de valoraciones tras pedidos pagados y entregados.",
    category: "marketing",
    defaultEnabled: false,
    implemented: false,
  },
  google_reviews: {
    key: "google_reviews",
    name: "Gestión de Reseñas Google",
    description: "Monitorización y asistente IA para contestar reseñas de clientes.",
    category: "marketing",
    defaultEnabled: false,
    implemented: false,
  },
  social_auto_post: {
    key: "social_auto_post",
    name: "Publicador en Redes Sociales",
    description: "Genera publicaciones en redes o blog para productos con stock físico.",
    category: "marketing",
    defaultEnabled: false,
    implemented: false,
  },
  cookies_consent: {
    key: "cookies_consent",
    name: "Consent Mode v2 & Cookies",
    description: "Configuración y control del modo de consentimiento v2 en frontend.",
    category: "marketing",
    defaultEnabled: false,
    implemented: false,
  },
};

export function getModulesByCategory(category: ModuleCategory): ModuleDefinition[] {
  return Object.values(MODULE_REGISTRY).filter((m) => m.category === category);
}

export function isKnownModule(key: string): boolean {
  return Object.hasOwn(MODULE_REGISTRY, key);
}

export {
  MODULE_CATEGORY_META,
  MODULE_CATEGORY_ORDER,
  computeModuleStats,
  filterModules,
  resolveModuleEnabled,
  type CategoryStats,
  type ModuleCategoryMeta,
  type ModuleFilterOptions,
  type ModuleStateItem,
  type ModuleStatsSummary,
  type ModuleStatusFilter,
} from "./moduleFilters.ts";
