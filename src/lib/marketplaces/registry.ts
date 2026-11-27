// Endtropia Hub — Marketplace Channel Registry (Plug-and-Play Mirakl Islands)
// Centralizes per-channel endpoints, official Mirakl state codes, and default EAN priorities

import { z } from "zod";

export const miraklChannelKeySchema = z.enum([
  "pccomponentes",
  "mediamarkt",
  "carrefour",
  "phonehouse",
  "worten",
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
  urls: {
    test?: string;
    prod: string;
  };
  defaultEanPriority: string[];
  defaultLeadtimeToShip: number;
  csvProfile: MiraklCsvProfile;
  defaultStrikePriceType?: string;
  strikePriceTypeOptions?: MiraklStrikePriceOption[];
  officialStates: MiraklStateOption[];
  defaultConditionMappings: Record<string, number>;
  errorPrefix: string;
}

export const MIRAKL_CHANNELS: Record<MiraklChannelKey, MiraklChannelDefinition> = {
  pccomponentes: {
    key: "pccomponentes",
    label: "PcComponentes",
    moduleKey: "marketplace_pccomponentes",
    moduleKeys: ["marketplace_pccomponentes", "channel_pccomponentes"],
    enabledInUi: true,
    urls: {
      test: "https://pccomponentes-eval.mirakl.net",
      prod: "https://pccomponentes-prod.mirakl.net",
    },
    defaultEanPriority: ["ean_pccomponentes", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 1,
    csvProfile: "standard",
    officialStates: [
      { code: 11, label: "11 — Nuevo (Brand New)" },
      { code: 1, label: "1 — Reacondicionado: Como nuevo" },
      { code: 2, label: "2 — Reacondicionado: Muy bueno / Excelente" },
      { code: 3, label: "3 — Reacondicionado: Bueno" },
      { code: 4, label: "4 — Reacondicionado: Correcto" },
    ],
    defaultConditionMappings: { Nuevo: 11, "Como nuevo": 1, Excelente: 2, Bueno: 3 },
    errorPrefix: "[PcComponentes] ",
  },
  mediamarkt: {
    key: "mediamarkt",
    label: "MediaMarkt",
    moduleKey: "marketplace_mediamarkt",
    moduleKeys: ["marketplace_mediamarkt", "channel_mediamarkt"],
    enabledInUi: true,
    urls: {
      test: "https://mediamarktsaturn-sandbox.mirakl.net",
      prod: "https://mediamarktsaturn.mirakl.net",
    },
    defaultEanPriority: ["ean_mediamarkt", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 2,
    csvProfile: "mediamarkt",
    defaultStrikePriceType: "recommended-retail-price",
    strikePriceTypeOptions: [
      {
        value: "recommended-retail-price",
        label: "recommended-retail-price (PVP recomendado / RRP — Validado)",
      },
      {
        value: "lowest-prior-price-according-to-state-law",
        label: "lowest-prior-price-according-to-state-law (Mínimo 30d — Ómnibus)",
      },
    ],
    officialStates: [
      { code: 11, label: "11 — Nuevo (Brand New)" },
      { code: 10, label: "10 — Reacondicionado: Como nuevo / Excelente" },
      { code: 8, label: "8 — Reacondicionado: Seminuevo / Muy bueno" },
      { code: 7, label: "7 — Reacondicionado: Funcional / Bueno" },
    ],
    // Zero hardcoded store-specific defaults; populated strictly from detected pa_estado terms
    defaultConditionMappings: {},
    errorPrefix: "[MediaMarkt] ",
  },
  carrefour: {
    key: "carrefour",
    label: "Carrefour",
    moduleKey: "marketplace_carrefour",
    moduleKeys: ["marketplace_carrefour", "channel_carrefour"],
    enabledInUi: true,
    urls: {
      prod: "https://carrefoures-prod.mirakl.net",
    },
    defaultEanPriority: ["ean_carrefour", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 2,
    csvProfile: "es_fiscal",
    officialStates: [
      { code: 11, label: "11 — Nuevo (Brand New)" },
      { code: 10, label: "10 — Reacondicionado / Renovado" },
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
    urls: {
      prod: "https://phonehousespain-prod.mirakl.net",
    },
    defaultEanPriority: ["ean_phonehouse", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 2,
    csvProfile: "es_fiscal",
    officialStates: [
      { code: 11, label: "11 — Nuevo (Brand New)" },
      { code: 1, label: "1 — Reacondicionado: Como nuevo / Premium" },
      { code: 2, label: "2 — Reacondicionado: Excelente / Muy bueno" },
      { code: 3, label: "3 — Reacondicionado: Bueno / Usado" },
    ],
    defaultConditionMappings: {},
    errorPrefix: "[PhoneHouse] ",
  },
  worten: {
    key: "worten",
    label: "Worten",
    moduleKey: "marketplace_worten",
    moduleKeys: ["marketplace_worten", "channel_worten"],
    enabledInUi: false,
    urls: {
      test: "https://worten-preprod.mirakl.net",
      prod: "https://worten-prod.mirakl.net",
    },
    defaultEanPriority: ["ean_worten", "ean", "global_unique_id"],
    defaultLeadtimeToShip: 1,
    csvProfile: "standard",
    officialStates: [
      { code: 11, label: "11 — Nuevo (Brand New)" },
      { code: 1, label: "1 — Reacondicionado: Como nuevo" },
      { code: 2, label: "2 — Reacondicionado: Muy bueno" },
      { code: 3, label: "3 — Reacondicionado: Bueno" },
    ],
    defaultConditionMappings: {},
    errorPrefix: "[Worten] ",
  },
};

export function isMiraklChannelKey(value: string): value is MiraklChannelKey {
  return value in MIRAKL_CHANNELS;
}

export function getMiraklChannel(value: string): MiraklChannelDefinition | null {
  return isMiraklChannelKey(value) ? MIRAKL_CHANNELS[value] : null;
}
