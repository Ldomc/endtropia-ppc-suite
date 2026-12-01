// Endtropia Hub — Mirakl OR11 / OR21 Order Types (extracted to keep client.ts <= 300 lines)

export interface MiraklOrderAddress {
  firstname?: string | null;
  lastname?: string | null;
  company?: string | null;
  street_1?: string | null;
  street_2?: string | null;
  city?: string | null;
  state?: string | null;
  zip_code?: string | null;
  country?: string | null;
  country_iso_code?: string | null;
  phone?: string | null;
  additional_info?: string | null;
}

export interface MiraklOrderLine {
  order_line_id: string;
  offer_sku?: string | null;
  product_sku?: string | null;
  product_title?: string | null;
  quantity: number;
  price?: number | string | null;
  price_unit?: number | string | null;
  order_line_state: string;
}

export interface MiraklOrder {
  order_id: string;
  commercial_id?: string | null;
  order_state: string;
  created_date?: string | null;
  last_updated_date?: string | null;
  currency_iso_code?: string | null;
  total_price?: number | string | null;
  price?: number | string | null;
  shipping_company?: string | null;
  shipping_tracking?: string | null;
  shipping_tracking_url?: string | null;
  order_additional_fields?: Array<{ code: string; value?: string | null }> | null;
  customer?: {
    firstname?: string | null;
    lastname?: string | null;
    billing_address?: MiraklOrderAddress | null;
    shipping_address?: MiraklOrderAddress | null;
  } | null;
  order_lines?: MiraklOrderLine[] | null;
}

export interface MiraklOrdersResponse {
  orders: MiraklOrder[];
  total_count?: number;
}

export interface MiraklAcceptLine {
  id: string;
  accepted: boolean;
  reason_code?: string;
}

export interface MiraklGetOrdersParams {
  startDate?: string;
  startUpdateDate?: string;
  orderStateCodes?: string[];
  orderIds?: string[];
  max?: number;
  offset?: number;
}

export interface KuantoKustaServicePoint {
  id?: string | null;
  harmonisedId?: string | null;
  psfKey?: string | null;
  name?: string | null;
  keyword?: string | null;
}

export interface KuantoKustaRawAddress {
  customerName?: string | null;
  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  zipCode?: string | null;
  country?: string | null;
  contact?: string | null;
  vat?: string | null;
  servicePoint?: KuantoKustaServicePoint | null;
}

export interface KuantoKustaRawProduct {
  offerSku?: string | null;
  sellerProductId?: string | null;
  name?: string | null;
  quantity?: number | string | null;
  price?: number | string | null;
  state?: string | null;
}

export interface KuantoKustaRawOrder {
  orderId: string;
  orderState: string;
  totalPrice?: number | string | null;
  createdAt?: string | null;
  billingAddress?: KuantoKustaRawAddress | null;
  deliveryAddress?: KuantoKustaRawAddress | null;
  products?: KuantoKustaRawProduct[] | null;
  commission?: { totalValue?: number | string | null } | null;
}
