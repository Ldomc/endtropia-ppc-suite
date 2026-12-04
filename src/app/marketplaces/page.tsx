import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { MarketplaceSection } from "@/components/marketplaces/MarketplaceSection";
import type { MarketplaceChannelSnapshot } from "@/components/marketplaces/types";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { CHANNEL_CATALOG } from "@/lib/marketplaces/channelCatalog";
import { parseIdealoExtraSettings } from "@/lib/marketplaces/idealo/types";
import {
  computeEffectiveKuantoKustaPct,
  parseKuantoKustaExtraSettings,
} from "@/lib/marketplaces/kuantokusta/types";
import {
  getCatalogFeedChannel,
  parseCatalogFeedExtraSettings,
} from "@/lib/marketplaces/catalogFeeds/types";
import { parseBackMarketExtraSettings } from "@/lib/marketplaces/backmarket/types";
import type { SyncSummary } from "@/lib/marketplaces/mirakl/types";
import { getMiraklChannel } from "@/lib/marketplaces/registry";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface MarketplacesPageProps {
  searchParams: Promise<{ store?: string }>;
}

interface ConfigRow {
  channel_key: string;
  enabled: boolean | null;
  environment: "test" | "prod" | null;
  last_sync_at: string | null;
  last_sync_status: "idle" | "running" | "success" | "failed" | null;
  last_sync_summary: SyncSummary | null;
  category_filter_mode: "all" | "include" | "exclude" | null;
  selected_categories: string[] | null;
  price_markup_pct: number | null;
  extra_settings: Record<string, unknown> | null;
}

interface ModuleRow {
  module_key: string;
  enabled: boolean;
}

export default async function MarketplacesPage({ searchParams }: MarketplacesPageProps) {
  const { user, stores } = await getSessionContext();

  if (!user) {
    redirect("/login?next=/marketplaces");
  }

  if (stores.length === 0) {
    return (
      <AppShell user={user} stores={stores} activeStore={null}>
        <div className="rounded-xl border border-border/70 bg-card p-12 text-center text-muted-foreground">
          No tienes tiendas asignadas para configurar marketplaces.
        </div>
      </AppShell>
    );
  }

  const { store: requestedStore } = await searchParams;
  const activeStore = resolveSelectedStore(stores, requestedStore);

  if (!activeStore) {
    return (
      <AppShell user={user} stores={stores} activeStore={null}>
        <div className="rounded-xl border border-border/70 bg-card p-12 text-center text-muted-foreground">
          No tienes tiendas asignadas para configurar marketplaces.
        </div>
      </AppShell>
    );
  }

  // Lightweight SSR snapshot (RLS-scoped) so Nivel 1 Hub paints immediately with real metrics
  const insforge = await createInsForgeServerClient();
  const [configsRes, modulesRes, shortagesRes] = await Promise.all([
    insforge.database
      .from("store_marketplace_configs")
      .select(
        "channel_key, enabled, environment, last_sync_at, last_sync_status, last_sync_summary, category_filter_mode, selected_categories, price_markup_pct, extra_settings"
      )
      .eq("store_id", activeStore.id),
    insforge.database
      .from("store_modules")
      .select("module_key, enabled")
      .eq("store_id", activeStore.id),
    insforge.database
      .from("marketplace_orders")
      .select("id")
      .eq("store_id", activeStore.id)
      .eq("sync_status", "insufficient_stock"),
  ]);
  const insufficientStockOrdersCount = Array.isArray(shortagesRes.data) ? shortagesRes.data.length : 0;

  const configByKey = new Map<string, ConfigRow>();
  for (const row of (configsRes.data ?? []) as ConfigRow[]) {
    configByKey.set(row.channel_key, row);
  }

  const enabledModules = new Set<string>();
  for (const row of (modulesRes.data ?? []) as ModuleRow[]) {
    if (row.enabled) enabledModules.add(row.module_key);
  }

  const initialSnapshots: Record<string, MarketplaceChannelSnapshot> = {};
  for (const ch of CHANNEL_CATALOG.filter((c) => c.implementedInHub)) {
    const cfg = configByKey.get(ch.key);
    const moduleEnabled = ch.moduleKeys.some((k) => enabledModules.has(k));

    if (ch.key === "idealo") {
      const extra = parseIdealoExtraSettings(cfg?.extra_settings);
      initialSnapshots[ch.key] = {
        channelKey: ch.key,
        enabled: Boolean(cfg?.enabled),
        moduleEnabled,
        cpcEur: extra.cpc_eur,
        useClickTracker: extra.use_click_tracker,
        categoryFilterMode: cfg?.category_filter_mode ?? "all",
        selectedCategoriesCount: Array.isArray(cfg?.selected_categories) ? cfg.selected_categories.length : 0,
        mappedConditionsCount: Object.keys(extra.condition_mappings_idealo).length,
      };
    } else if (ch.key === "kuantokusta") {
      const extra = parseKuantoKustaExtraSettings(cfg?.extra_settings);
      const basePct = Number(cfg?.price_markup_pct ?? 7);
      initialSnapshots[ch.key] = {
        channelKey: ch.key,
        enabled: Boolean(cfg?.enabled),
        moduleEnabled,
        tariffPlan: extra.tariff_plan,
        effectiveMarkupPct: computeEffectiveKuantoKustaPct(
          basePct,
          extra.include_bnpl,
          extra.commission_vat_pct
        ),
        categoryFilterMode: cfg?.category_filter_mode ?? "all",
        selectedCategoriesCount: Array.isArray(cfg?.selected_categories) ? cfg.selected_categories.length : 0,
        mappedConditionsCount: Object.keys(extra.condition_mappings_kk).length,
      };
    } else if (ch.key === "backmarket") {
      const extra = parseBackMarketExtraSettings(cfg?.extra_settings);
      initialSnapshots[ch.key] = {
        channelKey: ch.key,
        enabled: Boolean(cfg?.enabled),
        moduleEnabled,
        lastSyncAt: cfg?.last_sync_at ?? null,
        lastSyncStatus: cfg?.last_sync_status ?? "idle",
        lastSyncSummary: cfg?.last_sync_summary ?? {},
        backmarketMarketsCount: extra.markets.length,
        mappedConditionsCount: 0,
      };
    } else if (ch.family === "catalog_feed") {
      const feedDef = getCatalogFeedChannel(ch.key);
      const extra = parseCatalogFeedExtraSettings(cfg?.extra_settings, feedDef?.key);
      initialSnapshots[ch.key] = {
        channelKey: ch.key,
        enabled: Boolean(cfg?.enabled),
        moduleEnabled,
        feedFormat: feedDef?.formatLabel ?? "XML",
        categoryFilterMode: cfg?.category_filter_mode ?? "all",
        selectedCategoriesCount: Array.isArray(cfg?.selected_categories) ? cfg.selected_categories.length : 0,
        mappedConditionsCount: Object.keys(extra.condition_mappings).length,
      };
    } else {
      const miraklDef = getMiraklChannel(ch.key);
      initialSnapshots[ch.key] = {
        channelKey: ch.key,
        enabled: Boolean(cfg?.enabled),
        moduleEnabled,
        environment: cfg?.environment ?? (miraklDef?.urls.test ? "test" : "prod"),
        lastSyncAt: cfg?.last_sync_at ?? null,
        lastSyncStatus: cfg?.last_sync_status ?? "idle",
        lastSyncSummary: cfg?.last_sync_summary ?? {},
      };
    }
  }

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <Suspense fallback={null}>
        <MarketplaceSection
          key={activeStore.id}
          storeId={activeStore.id}
          storeSlug={activeStore.slug}
          storeName={activeStore.name}
          userEmail={user.email}
          isSuperAdmin={Boolean(user.isSuperAdmin)}
          initialSnapshots={initialSnapshots}
          insufficientStockOrdersCount={insufficientStockOrdersCount}
        />
      </Suspense>
    </AppShell>
  );
}
