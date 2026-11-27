// Endtropia Hub — Mirakl Channel Order Normalization Metadata
// Maps each registered Mirakl channel to WooCommerce payment_method & order attribution metadata

export interface MiraklChannelMeta {
  paymentMethod: string;
  fallbackEmail: string;
  sourceDomain: string;
  externalOrderMetaKey: string;
}

export const MIRAKL_CHANNEL_META: Record<string, MiraklChannelMeta> = {
  pccomponentes: {
    paymentMethod: "pccom_mirakl",
    fallbackEmail: "no-reply@pccomponentes.com",
    sourceDomain: "pccomponentes.com",
    externalOrderMetaKey: "ID Pedido PcCom",
  },
  mediamarkt: {
    paymentMethod: "mmktsaturn_mirakl",
    fallbackEmail: "no-reply@mediamarktsaturn.net",
    sourceDomain: "mediamarktsaturn.net",
    externalOrderMetaKey: "ID Pedido MediaMarkt",
  },
  carrefour: {
    paymentMethod: "carrefour_mirakl",
    fallbackEmail: "no-reply@carrefour.es",
    sourceDomain: "carrefour.es",
    externalOrderMetaKey: "ID Pedido Carrefour",
  },
  phonehouse: {
    paymentMethod: "phonehouse_mirakl",
    fallbackEmail: "no-reply@phonehouse.es",
    sourceDomain: "phonehouse.es",
    externalOrderMetaKey: "ID Pedido PhoneHouse",
  },
  worten: {
    paymentMethod: "worten_mirakl",
    fallbackEmail: "no-reply@worten.es",
    sourceDomain: "worten.es",
    externalOrderMetaKey: "ID Pedido Worten",
  },
  elcorteingles: {
    paymentMethod: "eci_mirakl",
    fallbackEmail: "no-reply@elcorteingles.es",
    sourceDomain: "elcorteingles.es",
    externalOrderMetaKey: "ID Pedido El Corte Inglés",
  },
  conforama: {
    paymentMethod: "conforama_mirakl",
    fallbackEmail: "no-reply@conforama.es",
    sourceDomain: "conforama.es",
    externalOrderMetaKey: "ID Pedido Conforama",
  },
  decathlon: {
    paymentMethod: "decathlon_mirakl",
    fallbackEmail: "no-reply@decathlon.es",
    sourceDomain: "decathlon.es",
    externalOrderMetaKey: "ID Pedido Decathlon",
  },
  pixmania: {
    paymentMethod: "pixmania_mirakl",
    fallbackEmail: "no-reply@pixmania.com",
    sourceDomain: "pixmania.com",
    externalOrderMetaKey: "ID Pedido Pixmania",
  },
};
