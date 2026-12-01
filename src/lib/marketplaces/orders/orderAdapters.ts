// Endtropia Hub — Store Order Adapter Factory (Mirakl, KuantoKusta KMS, BackMarket API)
// Keeps orderEngine.ts compact while gating every adapter strictly by enabled store module + credentials

import { BackMarketOrderAdapter } from "../backmarket/orderAdapter";
import { parseBackMarketExtraSettings } from "../backmarket/types";
import { parseKuantoKustaExtraSettings } from "../kuantokusta/types";
import { resolveMiraklEffectiveBaseUrl } from "../mirakl/platformDiscovery";
import { getMiraklChannel, isMiraklChannelKey } from "../registry";
import { KuantoKustaOrderAdapter } from "./kuantoKustaAdapter";
import { MiraklOrderAdapter } from "./miraklAdapter";
import type { MarketplaceOrderAdapter } from "./types";

interface ConfigRow {
  channel_key: string;
  environment: "test" | "prod" | null;
  shop_id: string | null;
  extra_settings: Record<string, unknown> | null;
}

interface CredRow {
  api_key: string;
  secondary_api_key: string | null;
}

export function buildStoreOrderAdapters(params: {
  configs: ConfigRow[];
  credsByKey: Map<string, CredRow>;
  enabledModules: Set<string>;
  channelFilter?: string;
}): MarketplaceOrderAdapter[] {
  const { configs, credsByKey, enabledModules, channelFilter } = params;
  const adapters: MarketplaceOrderAdapter[] = [];

  for (const cfg of configs) {
    if (channelFilter && cfg.channel_key !== channelFilter) continue;

    if (isMiraklChannelKey(cfg.channel_key)) {
      const def = getMiraklChannel(cfg.channel_key);
      const cred = credsByKey.get(cfg.channel_key);
      if (!def || !cred?.api_key?.trim() || !def.moduleKeys.some((k) => enabledModules.has(k))) continue;
      try {
        const baseUrlOverride = resolveMiraklEffectiveBaseUrl(
          def.key,
          cfg.environment ?? "test",
          cfg.extra_settings?.custom_api_url
        );
        adapters.push(
          new MiraklOrderAdapter({
            apiKey: cred.api_key.trim(),
            channelKey: def.key,
            channelLabel: def.label,
            environment: cfg.environment ?? "test",
            baseUrlOverride,
            shopId: cfg.shop_id,
          })
        );
      } catch {
        continue;
      }
    } else if (cfg.channel_key === "kuantokusta") {
      if (!enabledModules.has("marketplace_kuantokusta")) continue;
      const kmsKey = credsByKey.get("kuantokusta")?.secondary_api_key?.trim();
      if (!kmsKey) continue;
      const extra = parseKuantoKustaExtraSettings(cfg.extra_settings);
      adapters.push(
        new KuantoKustaOrderAdapter({
          kmsApiKey: kmsKey,
          environment: extra.kms_environment,
          idSuffix: extra.id_suffix,
        })
      );
    } else if (cfg.channel_key === "backmarket") {
      if (!enabledModules.has("marketplace_backmarket")) continue;
      const apiKey = credsByKey.get("backmarket")?.api_key?.trim();
      if (!apiKey) continue;
      const extra = parseBackMarketExtraSettings(cfg.extra_settings);
      adapters.push(new BackMarketOrderAdapter({ apiKey, userAgent: extra.user_agent }));
    }
  }

  return adapters;
}
