// Endtropia Hub — Channel Badges & Formatting Helpers for Catalog UX (Fase 4/5)

export interface ChannelMetaInfo {
  key: string;
  code: string;
  label: string;
}

export const CHANNEL_META_MAP: Record<string, ChannelMetaInfo> = {
  pccomponentes: { key: "pccomponentes", code: "Pc", label: "PcComponentes" },
  mediamarkt: { key: "mediamarkt", code: "MM", label: "MediaMarkt" },
  carrefour: { key: "carrefour", code: "CR", label: "Carrefour" },
  phonehouse: { key: "phonehouse", code: "PH", label: "PhoneHouse" },
  worten: { key: "worten", code: "WO", label: "Worten" },
  elcorteingles: { key: "elcorteingles", code: "ECI", label: "El Corte Inglés" },
  conforama: { key: "conforama", code: "CF", label: "Conforama" },
  decathlon: { key: "decathlon", code: "DC", label: "Decathlon" },
  pixmania: { key: "pixmania", code: "PX", label: "Pixmania" },
  backmarket: { key: "backmarket", code: "BM", label: "BackMarket" },
  idealo: { key: "idealo", code: "Id", label: "Idealo" },
  kuantokusta: { key: "kuantokusta", code: "KK", label: "KuantoKusta" },
  google_shopping: { key: "google_shopping", code: "GS", label: "Google Shopping" },
  meta_shop: { key: "meta_shop", code: "Mt", label: "Meta Catalog" },
  openai_shopping: { key: "openai_shopping", code: "AI", label: "OpenAI" },
};

export function getChannelShortCode(channelKey: string): string {
  const meta = CHANNEL_META_MAP[channelKey];
  if (meta) return meta.code;
  return channelKey.slice(0, 2).toUpperCase();
}

export function getChannelDisplayName(channelKey: string): string {
  const meta = CHANNEL_META_MAP[channelKey];
  if (meta) return meta.label;
  return channelKey.replace(/^marketplace_|^feed_/, "").replace(/_/g, " ");
}

export type ChannelSyncStatusVariant = "success" | "error" | "muted" | "pending";

export function getChannelStatusVariant(syncStatus?: string | null): ChannelSyncStatusVariant {
  if (syncStatus === "synced") return "success";
  if (syncStatus === "error") return "error";
  if (syncStatus === "omitted") return "muted";
  return "pending";
}

export function formatChannelStatusLabel(syncStatus?: string | null): string {
  if (syncStatus === "synced") return "OK";
  if (syncStatus === "error") return "Err";
  if (syncStatus === "omitted") return "Omit";
  return "—";
}

export function formatChannelPillText(channelKey: string, syncStatus?: string | null): string {
  const code = getChannelShortCode(channelKey);
  const status = formatChannelStatusLabel(syncStatus);
  return `${code} · ${status}`;
}

export function getChannelPillClasses(variant: ChannelSyncStatusVariant): string {
  switch (variant) {
    case "success":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20";
    case "error":
      return "border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20";
    case "muted":
      return "border-border/70 bg-muted/60 text-muted-foreground hover:bg-muted";
    case "pending":
    default:
      return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20";
  }
}
