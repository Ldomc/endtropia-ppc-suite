// Endtropia Hub — Catálogo Maestro: pills compactos por canal (columna única "Canales")

export type ChannelPillStatus = "synced" | "omitted" | "error";

export interface ChannelStateInput {
  product_id: string;
  channel_key: string;
  sync_status: ChannelPillStatus;
  last_sync_error: string | null;
}

export interface ChannelPill {
  channelKey: string;
  code: string;
  status: ChannelPillStatus;
  title: string;
}

const CHANNEL_META: Record<string, { code: string; label: string }> = {
  pccomponentes: { code: "Pc", label: "PcComponentes" },
  mediamarkt: { code: "MM", label: "MediaMarkt" },
  carrefour: { code: "Cf", label: "Carrefour" },
  phonehouse: { code: "PH", label: "PhoneHouse" },
  worten: { code: "Wo", label: "Worten" },
  elcorteingles: { code: "EC", label: "El Corte Inglés" },
  conforama: { code: "Cn", label: "Conforama" },
  decathlon: { code: "Dc", label: "Decathlon" },
  pixmania: { code: "Px", label: "Pixmania" },
  backmarket: { code: "BM", label: "BackMarket" },
  idealo: { code: "Id", label: "Idealo" },
  kuantokusta: { code: "KK", label: "KuantoKusta" },
};

const STATUS_LABEL: Record<ChannelPillStatus, string> = {
  synced: "Publicado",
  omitted: "Omitido",
  error: "Error",
};

const STATUS_ORDER: Record<ChannelPillStatus, number> = { error: 0, omitted: 1, synced: 2 };

/** Agrupa por producto y ordena pills: errores primero, luego omitidos, luego publicados. */
export function groupChannelPills(states: ChannelStateInput[]): Record<string, ChannelPill[]> {
  const byProduct: Record<string, ChannelPill[]> = {};
  for (const s of states) {
    const meta = CHANNEL_META[s.channel_key];
    const label = meta?.label ?? s.channel_key;
    const reason = s.sync_status !== "synced" && s.last_sync_error ? ` — ${s.last_sync_error}` : "";
    const pill: ChannelPill = {
      channelKey: s.channel_key,
      code: meta?.code ?? s.channel_key.slice(0, 2).toUpperCase(),
      status: s.sync_status,
      title: `${label}: ${STATUS_LABEL[s.sync_status]}${reason}`,
    };
    (byProduct[s.product_id] ??= []).push(pill);
  }
  for (const pills of Object.values(byProduct)) {
    pills.sort(
      (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.code.localeCompare(b.code)
    );
  }
  return byProduct;
}
