// Endtropia Hub — Marketplace Channel Registry (Plug-and-Play Mirakl Islands)
// Centralizes per-channel endpoints, official Mirakl state codes, and default EAN priorities

import { z } from "zod";

export const miraklChannelKeySchema = z.enum([
  "pccomponentes",
  "mediamarkt",
  "carrefour",
  "phonehouse",
  "worten",
  "elcorteingles",
  "conforama",
  "decathlon",
  "pixmania",
]);
export type MiraklChannelKey = z.infer<typeof miraklChannelKeySchema>;

export interface MiraklStateOption {
  code: number;
  label: string;
}

export interface MiraklStrikePriceOption {
  value: string;
  label: string;
}

export type MiraklCsvProfile = "standard" | "mediamarkt" | "es_fiscal";

export interface MiraklChannelDefinition {
  key: MiraklChannelKey;
  label: string;
  moduleKey: string;
  moduleKeys: string[];
  enabledInUi: boolean;
  urls: { test?: string; prod: string };
  defaultEanPriority: string[];
  defaultLeadtimeToShip: number;
  csvProfile: MiraklCsvProfile;
  defaultStrikePriceType?: string;
  strikePriceTypeOptions?: MiraklStrikePriceOption[];
  officialStates: MiraklStateOption[];
  defaultConditionMappings: Record<string, number>;
  excludedBackofficeLinks?: string[];
  errorPrefix: string;
}

const STANDARD_MIRAKL_STATES: MiraklStateOption[] = [
  { code: 11, label: "11 — Nuevo (Brand New)" },
  { code: 1, label: "1 — Reacondicionado: Como nuevo" },
  { code: 2, label: "2 — Reacondicionado: Muy bueno / Excelente" },
  { code: 3, label: "3 — Reacondicionado: Bueno" },
];

export const MIRAKL_CHANNELS: Record<MiraklChannelKey, MiraklChannelDefinition> = {
  pccomponentes: {
    key: "pccomponentes",
    label: "PcComponentes",
    moduleKey: "marketplace_pccomponentes",
    moduleKeys: ["marketplace_pccomponentes", "channel_pccomponentes"],
    enabledInUi: true,
    urls: { test: "https://pccomponentes-eval.mirakl.net", prod: "https://pccomponentes-prod.mirakl.net" },
    defaultEanPriority: ["ean_pccomponentes", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 1,
    csvProfile: "es_fiscal",
    officialStates: [
      { code: 11, label: "11 — Nuevo" },
      { code: 1, label: "1 — Reacondicionado: Como Nuevo" },
      { code: 2, label: "2 — Reacondicionado: Seminuevo" },
      { code: 3, label: "3 — Reacondicionado: Funcional" },
    ],
    defaultConditionMappings: { Nuevo: 11, "Como nuevo": 1, Excelente: 2, Bueno: 3 },
    excludedBackofficeLinks: ["returns"],
    errorPrefix: "[PcComponentes] ",
  },
  mediamarkt: {
    key: "mediamarkt",
    label: "MediaMarkt",
    moduleKey: "marketplace_mediamarkt",
    moduleKeys: ["marketplace_mediamarkt", "channel_mediamarkt"],
    enabledInUi: true,
    urls: { test: "https://mediamarktsaturn-sandbox.mirakl.net", prod: "https://mediamarktsaturn.mirakl.net" },
    defaultEanPriority: ["ean_mediamarkt", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 2,
    csvProfile: "mediamarkt",
    defaultStrikePriceType: "lowest-prior-price-according-to-state-law",
    strikePriceTypeOptions: [
      { value: "lowest-prior-price-according-to-state-law", label: "lowest-prior-price-according-to-state-law (Mínimo 30d — España / Ómnibus)" },
      { value: "recommended-retail-price", label: "recommended-retail-price (PVPR / RRP — No aplica en España)" },
    ],
    officialStates: [
      { code: 11, label: "11 — Nuevo" },
      { code: 10, label: "10 — Excelente" },
      { code: 8, label: "8 — Muy bueno" },
      { code: 7, label: "7 — Bueno" },
    ],
    defaultConditionMappings: {},
    errorPrefix: "[MediaMarkt] ",
  },
  carrefour: {
    key: "carrefour",
    label: "Carrefour",
    moduleKey: "marketplace_carrefour",
    moduleKeys: ["marketplace_carrefour", "channel_carrefour"],
    enabledInUi: true,
    urls: { prod: "https://carrefoures-prod.mirakl.net" },
    defaultEanPriority: ["ean_carrefour", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 2,
    csvProfile: "standard",
    officialStates: [
      { code: 11, label: "11 — Nuevo" },
      { code: 10, label: "10 — Renovado" },
    ],
    defaultConditionMappings: {},
    errorPrefix: "[Carrefour] ",
  },
  phonehouse: {
    key: "phonehouse",
    label: "PhoneHouse",
    moduleKey: "marketplace_phonehouse",
    moduleKeys: ["marketplace_phonehouse", "channel_phonehouse"],
    enabledInUi: true,
    urls: { prod: "https://phonehousespain-prod.mirakl.net" },
    defaultEanPriority: ["ean_phonehouse", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 3,
    csvProfile: "standard",
    officialStates: [
      { code: 11, label: "11 — Nuevo" },
      { code: 1, label: "1 — Reacondicionado - Como Nuevo" },
      { code: 2, label: "2 — Reacondicionado - Muy Bueno" },
      { code: 3, label: "3 — Reacondicionado - Funcional" },
    ],
    defaultConditionMappings: {},
    excludedBackofficeLinks: ["returns"],
    errorPrefix: "[PhoneHouse] ",
  },
  worten: {
    key: "worten",
    label: "Worten",
    moduleKey: "marketplace_worten",
    moduleKeys: ["marketplace_worten", "channel_worten"],
    enabledInUi: true,
    urls: { test: "https://worten-preprod.mirakl.net", prod: "https://worten-prod.mirakl.net" },
    defaultEanPriority: ["ean_worten", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 1,
    csvProfile: "standard",
    officialStates: STANDARD_MIRAKL_STATES,
    defaultConditionMappings: {},
    errorPrefix: "[Worten] ",
  },
  elcorteingles: {
    key: "elcorteingles",
    label: "El Corte Inglés",
    moduleKey: "marketplace_elcorteingles",
    moduleKeys: ["marketplace_elcorteingles", "channel_elcorteingles"],
    enabledInUi: true,
    urls: { prod: "https://api.marketplace.elcorteingles.es" },
    defaultEanPriority: ["ean_elcorteingles", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 2,
    csvProfile: "es_fiscal",
    officialStates: STANDARD_MIRAKL_STATES,
    defaultConditionMappings: {},
    errorPrefix: "[El Corte Inglés] ",
  },
  conforama: {
    key: "conforama",
    label: "Conforama",
    moduleKey: "marketplace_conforama",
    moduleKeys: ["marketplace_conforama", "channel_conforama"],
    enabledInUi: true,
    urls: { prod: "https://conforama-prod.mirakl.net" },
    defaultEanPriority: ["ean_conforama", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 2,
    csvProfile: "standard",
    officialStates: STANDARD_MIRAKL_STATES,
    defaultConditionMappings: {},
    errorPrefix: "[Conforama] ",
  },
  decathlon: {
    key: "decathlon",
    label: "Decathlon",
    moduleKey: "marketplace_decathlon",
    moduleKeys: ["marketplace_decathlon", "channel_decathlon"],
    enabledInUi: true,
    urls: { prod: "https://marketplace-decathlon-eu.mirakl.net" },
    defaultEanPriority: ["ean_decathlon", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 2,
    csvProfile: "standard",
    officialStates: STANDARD_MIRAKL_STATES,
    defaultConditionMappings: {},
    errorPrefix: "[Decathlon] ",
  },
  pixmania: {
    key: "pixmania",
    label: "Pixmania",
    moduleKey: "marketplace_pixmania",
    moduleKeys: ["marketplace_pixmania", "channel_pixmania"],
    enabledInUi: true,
    urls: { prod: "https://pixplace.pixmania.com" },
    defaultEanPriority: ["ean_pixmania", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 2,
    csvProfile: "standard",
    officialStates: STANDARD_MIRAKL_STATES,
    defaultConditionMappings: {},
    errorPrefix: "[Pixmania] ",
  },
};

export function isMiraklChannelKey(value: string): value is MiraklChannelKey {
  return value in MIRAKL_CHANNELS;
}

export function getMiraklChannel(value: string): MiraklChannelDefinition | null {
  return isMiraklChannelKey(value) ? MIRAKL_CHANNELS[value] : null;
}
