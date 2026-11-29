"use client";

// Endtropia Hub — Nivel 2: Mirakl Channel Workspace (PcComponentes & future Mirakl channels)
// Distributes Sync, Connection/Categories, Pricing/Commissions, and Conditions into clean tabs with unified save

import { useMemo } from "react";
import Link from "next/link";
import { AlertCircle, AlertTriangle, ArrowRight } from "lucide-react";
import { computeMiraklConfigDiff } from "@/lib/marketplaces/configDiff";
import { findMiraklConditionMapping } from "@/lib/marketplaces/mirakl/offerHelpers";
import { getMiraklChannel } from "@/lib/marketplaces/registry";
import type { ChannelCatalogEntry, ChannelTabId } from "@/lib/marketplaces/channelCatalog";
import { ChannelWorkspaceShell } from "./ChannelWorkspaceShell";
import { SyncStatusCard } from "./SyncStatusCard";
import { PcComponentesConfigCard } from "./PcComponentesConfigCard";
import { CategoryFilterCard } from "./CategoryFilterCard";
import { PricingMarginCard } from "./PricingMarginCard";
import { CategoryCommissionsCard } from "./CategoryCommissionsCard";
import { ConditionMapperCard } from "./ConditionMapperCard";
import { MiraklPriceSimulatorCard } from "./MiraklPriceSimulatorCard";
import { MiraklDiscoveryPanel } from "./MiraklDiscoveryPanel";
import { MiraklBackofficeLinksCard } from "./MiraklBackofficeLinksCard";
import { useMiraklChannelState } from "./useMiraklChannelState";
import type { ConditionOption, MarketplaceChannelSnapshot } from "./types";
import type { DiscoveredMiraklField } from "@/lib/marketplaces/mirakl/platformDiscovery";

interface MiraklChannelWorkspaceProps {
  storeId: string;
  channel: ChannelCatalogEntry;
  activeTab: ChannelTabId;
  onTabChange: (tab: ChannelTabId) => void;
  onBackToHub: () => void;
  onSwitchChannel: (channelKey: string) => void;
  onSnapshotUpdate: (snapshot: MarketplaceChannelSnapshot) => void;
}

function formatLastSyncLabel(iso: string | null): string {
  if (!iso) return "Sin sincronizaciones previas";
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "Última sincronización reciente";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Última sincronización: hace instantes";
  if (mins < 60) return `Última sincronización: hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Última sincronización: hace ${hours} h`;
  return `Última sincronización: hace ${Math.floor(hours / 24)} d`;
}

export function MiraklChannelWorkspace({
  storeId,
  channel,
  activeTab,
  onTabChange,
  onBackToHub,
  onSwitchChannel,
  onSnapshotUpdate,
}: MiraklChannelWorkspaceProps) {
  const state = useMiraklChannelState({
    storeId,
    channelKey: channel.key,
    channelName: channel.name,
    onSnapshotUpdate,
  });

  const diff = useMemo(
    () => computeMiraklConfigDiff(state.savedConfig, state.draftConfig, state.pendingApiKey),
    [state.savedConfig, state.draftConfig, state.pendingApiKey]
  );

  const unmappedTermsCount = useMemo(() => {
    if (!state.draftConfig) return 0;
    const mappings = state.draftConfig.condition_mappings;
    return state.detectedConditions.filter((term) => !findMiraklConditionMapping(mappings, term)).length;
  }, [state.detectedConditions, state.draftConfig]);

  if (state.isLoading || !state.draftConfig) {
    return (
      <div className="max-w-6xl mx-auto rounded-2xl border border-border/70 bg-card p-12 text-center text-xs text-muted-foreground animate-pulse">
        Cargando configuración de {channel.name}...
      </div>
    );
  }

  const draft = state.draftConfig;
  const moduleDisabled = draft.module_enabled === false;
  const syncStatus = draft.last_sync_status;
  const statusTone = moduleDisabled
    ? "warn"
    : syncStatus === "running"
    ? "running"
    : syncStatus === "failed"
    ? "error"
    : draft.enabled
    ? "ok"
    : "muted";
  const statusLabel = moduleDisabled
    ? "Módulo inactivo"
    : syncStatus === "running"
    ? "Sincronizando"
    : syncStatus === "failed"
    ? "Con errores"
    : draft.enabled
    ? "Activo"
    : "Pausado";

  const channelDef = getMiraklChannel(channel.key);
  const supportsStrikePrice = channelDef?.csvProfile === "mediamarkt";
  const strikePriceType = String(
    draft.extra_settings?.strike_price_type ??
      channelDef?.defaultStrikePriceType ??
      "recommended-retail-price"
  );

  const discoveredStates = Array.isArray(draft.extra_settings?.discovered_states)
    ? (draft.extra_settings.discovered_states as ConditionOption[])
    : [];
  const discoveredFields = Array.isArray(draft.extra_settings?.discovered_offer_fields)
    ? (draft.extra_settings.discovered_offer_fields as DiscoveredMiraklField[])
    : [];
  const effectiveOfficialStates = discoveredStates.length > 0 ? discoveredStates : state.officialStates;
  const customApiUrl = String(draft.extra_settings?.custom_api_url ?? "");
  const categoryMargins = (draft.extra_settings?.category_margins as Record<string, { rate_new: number; rate_refurbished?: number }>) || {};

  return (
    <ChannelWorkspaceShell
      channel={channel}
      activeTab={activeTab}
      onTabChange={onTabChange}
      onBackToHub={onBackToHub}
      onSwitchChannel={onSwitchChannel}
      statusLabel={statusLabel}
      statusTone={statusTone}
      subtitle={formatLastSyncLabel(draft.last_sync_at)}
      enabled={draft.enabled}
      enabledLabel="Canal activo"
      onToggleEnabled={(next) => state.patchDraft({ enabled: next })}
      unsavedCount={diff.totalChanges}
      unsavedByTab={diff.byTab}
      alertTabs={{ mapeo: unmappedTermsCount > 0 }}
      isSaving={state.isSaving}
      saveSuccess={state.saveSuccess}
      onSave={state.handleSave}
      onDiscard={state.handleDiscard}
      banner={
        <>
          {moduleDisabled && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  El módulo <strong>{channel.name}</strong> está desactivado en Gobernanza Global. Actívalo en Super Admin para sincronizar ofertas.
                </span>
              </div>
              <Link href="/admin" className="font-semibold underline hover:opacity-80">Ir a /admin →</Link>
            </div>
          )}
          {state.errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{state.errorMessage}</span>
            </div>
          )}
        </>
      }
    >
      {activeTab === "resumen" && (
        <div className="space-y-4">
          {unmappedTermsCount > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
              <span>
                Tienes <strong>{unmappedTermsCount}</strong>{" "}
                {unmappedTermsCount === 1 ? "estado en stock sin mapear" : "estados en stock sin mapear"}. Esos productos se omitirán del CSV.
              </span>
              <button
                type="button"
                onClick={() => onTabChange("mapeo")}
                className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80 cursor-pointer"
              >
                <span>Revisar mapeo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <SyncStatusCard
            syncStatus={draft.last_sync_status} lastSyncAt={draft.last_sync_at}
            summary={draft.last_sync_summary} onTriggerSync={state.handleTriggerSync}
            isSyncing={state.isSyncing} storeId={storeId}
            channelKey={channel.key} channelLabel={channel.name}
          />
          <MiraklBackofficeLinksCard
            channelKey={channel.key} channelLabel={channel.name}
            environment={draft.environment} customApiUrl={customApiUrl}
          />
        </div>
      )}

      {activeTab === "publicacion" && (
        <div className="space-y-6">
          <PcComponentesConfigCard
            channel={channel} config={draft} onChange={(patch) => state.patchDraft(patch)}
            pendingApiKey={state.pendingApiKey} onPendingApiKeyChange={state.setPendingApiKey}
            hideEnableToggle changedFields={diff.changedFields} disabled={state.isSaving} isOpen
          />
          <MiraklDiscoveryPanel
            storeId={storeId} channelKey={channel.key} channelLabel={channel.name}
            environment={draft.environment} shopId={draft.shop_id ?? null} hasApiKey={draft.has_api_key}
            customApiUrl={customApiUrl} discoveredStates={discoveredStates} discoveredFields={discoveredFields}
            recommendedProfile={draft.extra_settings?.recommended_csv_profile as "standard" | "mediamarkt" | "es_fiscal" | undefined}
            discoveredAt={draft.extra_settings?.discovered_at as string | undefined}
            disabled={state.isSaving} isChanged={diff.changedFields.has("custom_api_url")}
            onCustomUrlChange={(url) =>
              state.patchDraft({ extra_settings: { ...(draft.extra_settings || {}), custom_api_url: url } })
            }
            onDiscoveryComplete={state.applyDiscoveredMetadata}
          />
          <CategoryFilterCard
            categoryFilterMode={draft.category_filter_mode} selectedCategories={draft.selected_categories}
            onChange={(patch) => state.patchDraft(patch)} storeId={storeId} disabled={state.isSaving} isOpen
          />
        </div>
      )}

      {activeTab === "reglas" && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          <div className="space-y-6">
            <PricingMarginCard
              priceMarkupPct={draft.price_markup_pct}
              priceStrategy={draft.price_strategy}
              roundStrategy={draft.round_strategy}
              minStockThreshold={draft.min_stock_threshold}
              leadtimeToShip={draft.leadtime_to_ship}
              requireValidEan={draft.require_valid_ean}
              supportsStrikePrice={supportsStrikePrice}
              strikePriceType={strikePriceType}
              strikePriceTypeOptions={channelDef?.strikePriceTypeOptions}
              onStrikePriceTypeChange={(val) =>
                state.patchDraft({
                  extra_settings: { ...(draft.extra_settings || {}), strike_price_type: val },
                })
              }
              onChange={(patch) => state.patchDraft(patch)}
              changedFields={diff.changedFields}
              disabled={state.isSaving}
              isOpen={true}
            />
            <CategoryCommissionsCard
              categoryMargins={categoryMargins}
              defaultMarkupPct={draft.price_markup_pct}
              storeId={storeId}
              onChange={(nextMargins) =>
                state.patchDraft({
                  extra_settings: { ...(draft.extra_settings || {}), category_margins: nextMargins },
                })
              }
              disabled={state.isSaving}
              isOpen={true}
            />
          </div>

          <MiraklPriceSimulatorCard
            channelLabel={channel.name}
            defaultMarkupPct={draft.price_markup_pct}
            priceStrategy={draft.price_strategy}
            roundStrategy={draft.round_strategy}
            categoryMargins={categoryMargins}
            minStockThreshold={draft.min_stock_threshold}
            leadtimeToShip={draft.leadtime_to_ship}
            supportsStrikePrice={supportsStrikePrice}
          />
        </div>
      )}

      {activeTab === "mapeo" && (
        <ConditionMapperCard
          channelLabel={channel.name}
          conditionAttribute={draft.condition_attribute}
          conditionMappings={draft.condition_mappings}
          detectedConditions={state.detectedConditions}
          officialStates={effectiveOfficialStates}
          onAttributeChange={(attr) => state.patchDraft({ condition_attribute: attr })}
          onMappingChange={(name, code) =>
            state.patchDraft({ condition_mappings: { ...draft.condition_mappings, [name]: code } })
          }
          onRemoveMapping={(name) => {
            const next = { ...draft.condition_mappings };
            delete next[name];
            state.patchDraft({ condition_mappings: next });
          }}
          onAddCustomMapping={(name, code) =>
            state.patchDraft({ condition_mappings: { ...draft.condition_mappings, [name]: code } })
          }
          changedFields={diff.changedFields}
          disabled={state.isSaving}
          isOpen={true}
        />
      )}
    </ChannelWorkspaceShell>
  );
}
