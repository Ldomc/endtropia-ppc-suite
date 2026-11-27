// Endtropia Hub — Mirakl MMP Orders Adapter (OR11 List + OR21 Accept)
// Supports PcComponentes, MediaMarkt, Worten and any future registered Mirakl channel

import { MiraklMmpClient, type MiraklOrder } from "../mirakl/client.ts";
import type { MiraklEnvironment } from "../mirakl/types.ts";
import type { MiraklChannelKey } from "../registry.ts";
import { normalizeMiraklOrder } from "./orderNormalizer.ts";
import type { MarketplaceOrderAdapter, NormalizedMarketplaceOrder } from "./types.ts";

export interface MiraklOrderAdapterOptions {
  apiKey: string;
  channelKey: MiraklChannelKey;
  channelLabel: string;
  environment: MiraklEnvironment;
  baseUrlOverride?: string;
  shopId?: string | null;
}

const MAX_PAGES = 3;
const PAGE_SIZE = 100;

export class MiraklOrderAdapter implements MarketplaceOrderAdapter {
  readonly channelKey: string;
  readonly channelLabel: string;
  private readonly client: MiraklMmpClient;

  constructor(options: MiraklOrderAdapterOptions) {
    this.channelKey = options.channelKey;
    this.channelLabel = options.channelLabel;
    this.client = new MiraklMmpClient({
      apiKey: options.apiKey,
      channelKey: options.channelKey,
      environment: options.environment,
      baseUrlOverride: options.baseUrlOverride,
      shopId: options.shopId,
    });
  }

  async fetchRecentOrders(lookbackHours = 48): Promise<NormalizedMarketplaceOrder[]> {
    const startDate = new Date(Date.now() - lookbackHours * 3600_000).toISOString();
    const collected: MiraklOrder[] = [];

    for (let page = 0; page < MAX_PAGES; page += 1) {
      const offset = page * PAGE_SIZE;
      const res = await this.client.getOrders({
        startDate,
        orderStateCodes: ["WAITING_ACCEPTANCE", "SHIPPING", "SHIPPED"],
        max: PAGE_SIZE,
        offset,
      });
      collected.push(...res.orders);
      if (res.orders.length < PAGE_SIZE) break;
      if (res.total_count !== undefined && collected.length >= res.total_count) break;
    }

    return collected.map((o) => normalizeMiraklOrder(o, this.channelKey, this.channelLabel));
  }

  async acceptOrder(order: NormalizedMarketplaceOrder): Promise<void> {
    if (order.lines.length === 0) {
      throw new Error(`El pedido ${order.externalOrderId} no contiene líneas aceptables.`);
    }
    const acceptLines = order.lines.map((line) => ({
      id: line.externalLineId,
      accepted: true,
    }));
    await this.client.acceptOrder(order.externalOrderId, acceptLines);
  }
}
