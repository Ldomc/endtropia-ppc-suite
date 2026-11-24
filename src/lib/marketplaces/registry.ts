// Endtropia Hub — Marketplace Channel Registry (Plug-and-Play Mirakl Islands)
// Centralizes per-channel endpoints, official Mirakl state codes, and default EAN priorities

import { z } from "zod";

export const miraklChannelKeySchema = z.enum(["pccomponentes", "mediamarkt", "worten"]);
export type MiraklChannelKey = z.infer<typeof miraklChannelKeySchema>;

export interface MiraklStateOption {
  code: number;
  label: string;
}

export interface MiraklChannelDefinition {
  key: MiraklChannelKey;
  label: string;
  moduleKey: string;
  enabledInUi: boolean;
  urls: {
    test: string;
    prod: string;
  };
  defaultEanPriority: string[];
  officialStates: MiraklStateOption[];
  defaultConditionMappings: Record<string, number>;
  errorPrefix: string;
}

export const MIRAKL_CHANNELS: Record<MiraklChannelKey, MiraklChannelDefinition> = {
  pccomponentes: {
    key: "pccomponentes",
    label: "PcComponentes",
    moduleKey: "channel_pccomponentes",
    enabledInUi: true,
    urls: {
      test: "https://pccomponentes-eval.mirakl.net",
      prod: "https://pccomponentes-marketplace.mirakl.net",
    },
    defaultEanPriority: ["ean_pccomponentes", "ean", "global_unique_id"],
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
    moduleKey: "channel_mediamarkt",
    enabledInUi: false,
    urls: {
      test: "https://mediamarkt-sandbox.mirakl.net",
      prod: "https://mediamarkt.mirakl.net",
    },
    defaultEanPriority: ["ean_mediamarkt", "ean", "global_unique_id"],
    officialStates: [
      { code: 11, label: "11 — Nuevo (Brand New)" },
      { code: 10, label: "10 — Reacondicionado: Como nuevo" },
      { code: 8, label: "8 — Reacondicionado: Muy bueno" },
      { code: 7, label: "7 — Reacondicionado: Bueno" },
    ],
    defaultConditionMappings: { Nuevo: 11 },
    errorPrefix: "[MediaMarkt] ",
  },
  worten: {
    key: "worten",
    label: "Worten",
    moduleKey: "channel_worten",
    enabledInUi: false,
    urls: {
      test: "https://worten-preprod.mirakl.net",
      prod: "https://worten-prod.mirakl.net",
    },
    defaultEanPriority: ["ean_worten", "ean", "global_unique_id"],
    officialStates: [
      { code: 11, label: "11 — Nuevo (Brand New)" },
      { code: 1, label: "1 — Reacondicionado: Como nuevo" },
      { code: 2, label: "2 — Reacondicionado: Muy bueno" },
      { code: 3, label: "3 — Reacondicionado: Bueno" },
    ],
    defaultConditionMappings: { Nuevo: 11 },
    errorPrefix: "[Worten] ",
  },
};

export function isMiraklChannelKey(value: string): value is MiraklChannelKey {
  return value in MIRAKL_CHANNELS;
}

export function getMiraklChannel(value: string): MiraklChannelDefinition | null {
  return isMiraklChannelKey(value) ? MIRAKL_CHANNELS[value] : null;
}
