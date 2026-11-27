"use client";

// Endtropia Hub — Nivel 2: BackMarket Channel Workspace
// Manages EU multi-market CSV sync, task polling, net commission pricing, and strict grade mapping

import { useMemo } from "react";
import Link from "next/link";
import { AlertCircle, AlertTriangle, ArrowRight } from "lucide-react";
import type { ChannelCatalogEntry, ChannelTabId } from "@/lib/marketplaces/channelCatalog";
import { computeBackMarketConfigDiff } from "@/lib/marketplaces/backmarket/types";
import { findMiraklConditionMapping } from "@/lib/marketplaces/mirakl/offerHelpers";
import { BackMarketConnectionCard, BackMarketSyncCard } from "./BackMarketSettingsCards";
import { CategoryCommissionsCard } from "./CategoryCommissionsCard";
import { CategoryFilterCard } from "./CategoryFilterCard";
import { ChannelWorkspaceShell } from "./ChannelWorkspaceShell";
import { ConditionMapperCard } from "./ConditionMapperCard";
import { MiraklPriceSimulatorCard } from "./MiraklPriceSimulatorCard";
import { PricingMarginCard } from "./PricingMarginCard";
import { useBackMarketChannelState } from "./useBackMarketChannelState";
import type { MarketplaceChannelSnapshot } from "./types";

interface BackMarketWorkspaceProps {
  storeId: string;
  channel: ChannelCatalogEntry;
  activeTab: ChannelTabId;
  onTabChange: (tab: ChannelTabId) => void;
  onBackToHub: () => void;
  onSwitchChannel: (channelKey: string) => void;
  onSnapshotUpdate: (snapshot: MarketplaceChannelSnapshot) => void;
}

export function BackMarketChannelWorkspace({
  storeId,
  channel,
  activeTab,
  onTabChange,
  onBackToHub,
  onSwitchChannel,
  onSnapshotUpdate,
}: BackMarketWorkspaceProps) {
  const state = useBackMarketChannelState({ storeId, onSnapshotUpdate });

  const diff = useMemo(
    () => computeBackMarketConfigDiff(state.savedConfig, state.draftConfig, state.pendingApiKey),
    [state.savedConfig, state.draftConfig, state.pendingApiKey]
  );

  const unmappedCount = useMemo(() => {
    if (!state.draftConfig) return 0;
    return state.detectedConditions.filter(
      (term) => !findMiraklConditionMapping(state.draftConfig!.condition_mappings, term)
    ).length;
  }, [state.detectedConditions, state.draftConfig]);

  if (state.isLoading || !state.draftConfig) {
    return (
      <div className="max-w-6xl mx-auto rounded-2xl border border-border/70 bg-card p-12 text-center text-xs text-muted-foreground animate-pulse">
        Cargando configuración de BackMarket...
      </div>
    );
  }

  const draft = state.draftConfig;
  const moduleDisabled = !draft.module_enabled;
  const statusTone = moduleDisabled
    ? "warn"
    : draft.last_sync_status === "running"
    ? "running"
    : draft.last_sync_status === "failed"
    ? "error"
    : draft.enabled
    ? "ok"
    : "muted";
  const statusLabel = moduleDisabled
    ? "Módulo inactivo"
    : draft.last_sync_status === "running"
    ? "Sincronizando"
    : draft.last_sync_status === "failed"
    ? "Con errores"
    : draft.enabled
    ? "Activo"
    : "Pausado";

  return (
    <ChannelWorkspaceShell
      channel={channel}
      activeTab={activeTab}
      onTabChange={onTabChange}
      onBackToHub={onBackToHub}
      onSwitchChannel={onSwitchChannel}
      statusLabel={statusLabel}
      statusTone={statusTone}
      subtitle={`${draft.extra_settings.markets.length} mercados UE configurados`}
      enabled={draft.enabled}
      enabledLabel="Canal activo"
      onToggleEnabled={(enabled) => state.patchDraft({ enabled })}
      unsavedCount={diff.totalChanges}
      unsavedByTab={diff.byTab}
      alertTabs={{ mapeo: unmappedCount > 0 }}
      isSaving={state.isSaving}
      saveSuccess={state.saveSuccess}
      onSave={state.handleSave}
      onDiscard={state.handleDiscard}
      banner={
        <>
          {moduleDisabled && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 shrink-0" /> El módulo BackMarket está desactivado en /admin.</span>
              <Link href="/admin" className="font-semibold underline">Ir a /admin →</Link>
            </div>
          )}
          {state.errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" /><span>{state.errorMessage}</span>
            </div>
          )}
        </>
      }
    >
      {activeTab === "resumen" && (
        <div className="space-y-4">
          {unmappedCount > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2">
              <span>Tienes <strong>{unmappedCount}</strong> estados en stock sin mapear a grados BackMarket (9, 0, 1, 2, 3).</span>
              <button type="button" onClick={() => onTabChange("mapeo")} className="inline-flex items-center gap-1 font-semibold underline cursor-pointer">
                <span>Revisar mapeo</span><ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <BackMarketSyncCard
            syncStatus={draft.last_sync_status}
            lastSyncAt={draft.last_sync_at}
            summary={draft.last_sync_summary}
            onTriggerSync={state.handleTriggerSync}
            isSyncing={state.isSyncing}
            disabled={moduleDisabled}
          />
        </div>
      )}

      {activeTab === "publicacion" && (
        <div className="space-y-6">
          <BackMarketConnectionCard
            config={draft}
            pendingApiKey={state.pendingApiKey}
            onPendingApiKeyChange={state.setPendingApiKey}
            onChange={state.patchDraft}
            changedFields={diff.changedFields}
            disabled={state.isSaving}
          />
          <CategoryFilterCard
            categoryFilterMode={draft.category_filter_mode}
            selectedCategories={draft.selected_categories}
            onChange={(patch) => state.patchDraft(patch)}
            storeId={storeId}
            disabled={state.isSaving}
            isOpen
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
              leadtimeToShip={1}
              requireValidEan={draft.require_valid_ean}
              onChange={(patch) => {
                state.patchDraft({
                  ...(patch.price_markup_pct !== undefined ? { price_markup_pct: patch.price_markup_pct } : {}),
                  ...(patch.price_strategy !== undefined ? { price_strategy: patch.price_strategy } : {}),
                  ...(patch.round_strategy !== undefined ? { round_strategy: patch.round_strategy } : {}),
                  ...(patch.min_stock_threshold !== undefined ? { min_stock_threshold: patch.min_stock_threshold } : {}),
                  ...(patch.require_valid_ean !== undefined ? { require_valid_ean: patch.require_valid_ean } : {}),
                });
              }}
              changedFields={diff.changedFields}
              disabled={state.isSaving}
              isOpen
            />
            <CategoryCommissionsCard
              categoryMargins={draft.extra_settings.category_margins}
              defaultMarkupPct={draft.price_markup_pct}
              storeId={storeId}
              onChange={(margins) => state.patchDraft({ extra_settings: { ...draft.extra_settings, category_margins: margins } })}
              disabled={state.isSaving}
              isOpen
            />
          </div>
          <MiraklPriceSimulatorCard
            channelLabel="BackMarket"
            defaultMarkupPct={draft.price_markup_pct}
            priceStrategy={draft.price_strategy}
            roundStrategy={draft.round_strategy}
            categoryMargins={draft.extra_settings.category_margins}
            minStockThreshold={draft.min_stock_threshold}
            leadtimeToShip={1}
          />
        </div>
      )}

      {activeTab === "mapeo" && (
        <ConditionMapperCard
          channelLabel="BackMarket"
          conditionAttribute={draft.condition_attribute}
          conditionMappings={draft.condition_mappings}
          detectedConditions={state.detectedConditions}
          officialStates={state.officialStates}
          onAttributeChange={(condition_attribute) => state.patchDraft({ condition_attribute })}
          onMappingChange={(name, code) => state.patchDraft({ condition_mappings: { ...draft.condition_mappings, [name]: code } })}
          onRemoveMapping={(name) => {
            const next = { ...draft.condition_mappings };
            delete next[name];
            state.patchDraft({ condition_mappings: next });
          }}
          onAddCustomMapping={(name, code) => state.patchDraft({ condition_mappings: { ...draft.condition_mappings, [name]: code } })}
          changedFields={diff.changedFields}
          disabled={state.isSaving}
          isOpen
        />
      )}
    </ChannelWorkspaceShell>
  );
}
