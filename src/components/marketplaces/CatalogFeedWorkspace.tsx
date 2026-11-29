"use client";

// Endtropia Hub — Nivel 2: Unified Workspace for Catalog & AI Feeds (Google Shopping, Meta, OpenAI)

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, AlertTriangle } from "lucide-react";
import type { ChannelCatalogEntry, ChannelTabId } from "@/lib/marketplaces/channelCatalog";
import {
  CATALOG_FEED_CHANNELS,
  type CatalogFeedChannelKey,
  type CatalogFeedConfigPublic,
  type CatalogFeedStats,
} from "@/lib/marketplaces/catalogFeeds/types";
import { computeCatalogFeedConfigDiff } from "@/lib/marketplaces/configDiff";
import { CategoryCommissionsCard } from "./CategoryCommissionsCard";
import { CategoryFilterCard } from "./CategoryFilterCard";
import { CategoryGoogleCategoryCard } from "./CategoryGoogleCategoryCard";
import { CatalogFeedConditionMapper, CatalogFeedDiagnosticCard, CatalogFeedUrlCard } from "./CatalogFeedSettingsCards";
import { ChannelWorkspaceShell } from "./ChannelWorkspaceShell";
import type { MarketplaceChannelSnapshot } from "./types";

interface CatalogFeedWorkspaceProps {
  storeId: string;
  storeSlug: string;
  channel: ChannelCatalogEntry;
  activeTab: ChannelTabId;
  onTabChange: (tab: ChannelTabId) => void;
  onBackToHub: () => void;
  onSwitchChannel: (channelKey: string) => void;
  onSnapshotUpdate: (snapshot: MarketplaceChannelSnapshot) => void;
}

export function CatalogFeedWorkspace({
  storeId,
  storeSlug,
  channel,
  activeTab,
  onTabChange,
  onBackToHub,
  onSwitchChannel,
  onSnapshotUpdate,
}: CatalogFeedWorkspaceProps) {
  const feedDef = CATALOG_FEED_CHANNELS[channel.key as CatalogFeedChannelKey];
  const [savedConfig, setSavedConfig] = useState<CatalogFeedConfigPublic | null>(null);
  const [draftConfig, setDraftConfig] = useState<CatalogFeedConfigPublic | null>(null);
  const [detectedConditions, setDetectedConditions] = useState<string[]>([]);
  const [previewStats, setPreviewStats] = useState<CatalogFeedStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    setIsLoading(true);
    try {
      const [cfgRes, condRes, prevRes] = await Promise.all([
        fetch(`/api/stores/${storeId}/marketplaces/feeds/${channel.key}/config`),
        fetch(`/api/stores/${storeId}/marketplaces/feeds/${channel.key}/conditions`),
        fetch(`/api/stores/${storeId}/marketplaces/feeds/${channel.key}/preview`),
      ]);
      if (cfgRes.ok) {
        const loaded = (await cfgRes.json()).config as CatalogFeedConfigPublic;
        setSavedConfig(loaded);
        setDraftConfig(structuredClone(loaded));
        onSnapshotUpdate({
          channelKey: channel.key,
          enabled: loaded.enabled,
          moduleEnabled: loaded.module_enabled,
          feedFormat: feedDef.formatLabel,
          categoryFilterMode: loaded.category_filter_mode,
          selectedCategoriesCount: loaded.selected_categories.length,
          mappedConditionsCount: Object.keys(loaded.extra_settings.condition_mappings).length,
        });
      } else {
        setErrorMessage(`No se pudo cargar la configuración de ${channel.name}.`);
      }
      if (condRes.ok) setDetectedConditions((await condRes.json()).detectedConditions ?? []);
      if (prevRes.ok) setPreviewStats((await prevRes.json()).stats ?? null);
    } catch {
      setErrorMessage(`Error de red al cargar ${channel.name}.`);
    } finally {
      setIsLoading(false);
    }
  }, [storeId, channel.key, channel.name, feedDef.formatLabel, onSnapshotUpdate]);

  useEffect(() => { fetchConfig(); }, [fetchConfig]);
  const diff = useMemo(() => computeCatalogFeedConfigDiff(savedConfig, draftConfig), [savedConfig, draftConfig]);

  const savePayload = async (regenerateToken = false) => {
    if (!draftConfig) return;
    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/feeds/${channel.key}/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: draftConfig.enabled,
          condition_attribute: draftConfig.condition_attribute,
          ean_priority: draftConfig.ean_priority,
          require_valid_ean: draftConfig.require_valid_ean,
          category_filter_mode: draftConfig.category_filter_mode,
          selected_categories: draftConfig.selected_categories,
          price_markup_pct: draftConfig.price_markup_pct,
          price_strategy: draftConfig.price_strategy,
          round_strategy: draftConfig.round_strategy,
          min_stock_threshold: draftConfig.min_stock_threshold,
          extra_settings: draftConfig.extra_settings,
          ...(regenerateToken ? { regenerate_feed_token: true } : {}),
        }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Error al guardar.");
      setSaveSuccess(true);
      await fetchConfig();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !draftConfig) {
    return <div className="h-64 rounded-2xl border border-border/60 bg-card animate-pulse" />;
  }

  const extra = draftConfig.extra_settings;
  const updateExtra = (patch: Partial<CatalogFeedConfigPublic["extra_settings"]>) =>
    setDraftConfig((prev) => (prev ? { ...prev, extra_settings: { ...prev.extra_settings, ...patch } } : prev));
  const statusTone = !draftConfig.module_enabled ? "warn" : draftConfig.enabled ? "ok" : "muted";
  const statusLabel = !draftConfig.module_enabled ? "Módulo inactivo" : draftConfig.enabled ? "Activo" : "Pausado";

  return (
    <ChannelWorkspaceShell
      channel={channel}
      activeTab={activeTab}
      onTabChange={onTabChange}
      onBackToHub={onBackToHub}
      onSwitchChannel={onSwitchChannel}
      statusLabel={statusLabel}
      statusTone={statusTone}
      subtitle={`${channel.familyLabel} · Formato ${feedDef.formatLabel} bajo demanda`}
      enabled={draftConfig.enabled}
      enabledLabel="Feed activo"
      onToggleEnabled={(next) => setDraftConfig((prev) => (prev ? { ...prev, enabled: next } : prev))}
      unsavedCount={diff.totalChanges}
      unsavedByTab={diff.byTab}
      isSaving={isSaving}
      saveSuccess={saveSuccess}
      onSave={() => savePayload(false)}
      onDiscard={() => savedConfig && setDraftConfig(structuredClone(savedConfig))}
      banner={!draftConfig.module_enabled && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>El módulo <code>{feedDef.moduleKey}</code> está desactivado en <code>/admin</code> para esta tienda.</span>
        </div>
      )}
    >
      {errorMessage && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {activeTab === "resumen" && (
        <div className="space-y-6">
          <CatalogFeedUrlCard def={feedDef} storeSlug={storeSlug} config={draftConfig} disabled={isSaving} onRegenerateToken={() => savePayload(true)} />
          <CatalogFeedDiagnosticCard stats={previewStats} onGoToMapping={() => onTabChange("mapeo")} />
        </div>
      )}

      {activeTab === "publicacion" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-sm text-xs">
            <h2 className="text-sm font-semibold text-foreground">Opciones de publicación ({channel.name})</h2>
            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                <input type="checkbox" checked={extra.strip_title_after_dash} onChange={(e) => updateExtra({ strip_title_after_dash: e.target.checked })} className="h-4 w-4 rounded border-border text-primary" />
                <span>Recortar título tras « - » (grado interno fuera)</span>
              </label>
              <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                <input type="checkbox" checked={extra.enable_utms} onChange={(e) => updateExtra({ enable_utms: e.target.checked })} className="h-4 w-4 rounded border-border text-primary" />
                <span>Inyectar UTMs de atribución ({extra.utm_source}/{extra.utm_medium})</span>
              </label>
              <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                <input type="checkbox" checked={extra.emit_out_of_stock} onChange={(e) => updateExtra({ emit_out_of_stock: e.target.checked })} className="h-4 w-4 rounded border-border text-primary" />
                <span>Incluir productos agotados como <code>out_of_stock</code></span>
              </label>
              {channel.key === "openai_feed" && (
                <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                  <input type="checkbox" checked={extra.enable_checkout} onChange={(e) => updateExtra({ enable_checkout: e.target.checked })} className="h-4 w-4 rounded border-border text-primary" />
                  <span>Habilitar bandera <code>enable_checkout</code> (Instant Checkout)</span>
                </label>
              )}
            </div>
          </div>
          <CategoryFilterCard
            categoryFilterMode={draftConfig.category_filter_mode}
            selectedCategories={draftConfig.selected_categories}
            storeId={storeId}
            isOpen
            onChange={(patch) => setDraftConfig((prev) => (prev ? { ...prev, ...patch } : prev))}
          />
        </div>
      )}

      {activeTab === "reglas" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-sm text-xs">
            <h2 className="text-sm font-semibold text-foreground">Precios, envío, EAN y atribución</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <label className="space-y-1">
                <span className="text-muted-foreground font-medium">Comisión / Margen (%)</span>
                <input type="number" step="0.1" min="0" max="95" value={draftConfig.price_markup_pct} onChange={(e) => setDraftConfig((p) => (p ? { ...p, price_markup_pct: Number(e.target.value) || 0 } : p))} className="w-full min-h-[38px] rounded-xl border border-border/80 bg-background px-3 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="text-muted-foreground font-medium">Envío estándar (€)</span>
                <input type="number" step="0.01" min="0" value={extra.shipping_cost_eur} onChange={(e) => updateExtra({ shipping_cost_eur: Number(e.target.value) || 0 })} className="w-full min-h-[38px] rounded-xl border border-border/80 bg-background px-3 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="text-muted-foreground font-medium">Envío gratis desde (€)</span>
                <input type="number" step="1" min="0" value={extra.free_shipping_threshold_eur} onChange={(e) => updateExtra({ free_shipping_threshold_eur: Number(e.target.value) || 0 })} className="w-full min-h-[38px] rounded-xl border border-border/80 bg-background px-3 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="text-muted-foreground font-medium">Stock mínimo</span>
                <input type="number" min="1" value={draftConfig.min_stock_threshold} onChange={(e) => setDraftConfig((p) => (p ? { ...p, min_stock_threshold: Math.max(1, Number(e.target.value) || 1) } : p))} className="w-full min-h-[38px] rounded-xl border border-border/80 bg-background px-3 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="text-muted-foreground font-medium">Marca por defecto</span>
                <input type="text" value={extra.default_brand} onChange={(e) => updateExtra({ default_brand: e.target.value })} placeholder="Opcional" className="w-full min-h-[38px] rounded-xl border border-border/80 bg-background px-3" />
              </label>
              <label className="space-y-1">
                <span className="text-muted-foreground font-medium">Google Product Category</span>
                <input type="text" value={extra.google_product_category} onChange={(e) => updateExtra({ google_product_category: e.target.value })} placeholder="Ej. 267 (Smartphones)" className="w-full min-h-[38px] rounded-xl border border-border/80 bg-background px-3" />
              </label>
            </div>
            <label className="inline-flex items-center gap-2 pt-2 font-medium cursor-pointer">
              <input type="checkbox" checked={draftConfig.require_valid_ean} onChange={(e) => setDraftConfig((p) => (p ? { ...p, require_valid_ean: e.target.checked } : p))} className="h-4 w-4 rounded border-border text-primary" />
              <span>Exigir EAN válido (8/12/13/14 dígitos)</span>
            </label>
          </div>
          <CategoryCommissionsCard
            categoryMargins={extra.category_margins}
            defaultMarkupPct={draftConfig.price_markup_pct}
            storeId={storeId}
            onChange={(nextMargins) => updateExtra({ category_margins: nextMargins })}
          />
          <CategoryGoogleCategoryCard
            storeId={storeId}
            categoryGoogleCategories={extra.category_google_categories}
            defaultGoogleCategory={extra.google_product_category}
            disabled={isSaving}
            onChange={(next) => updateExtra({ category_google_categories: next })}
          />
        </div>
      )}

      {activeTab === "mapeo" && (
        <CatalogFeedConditionMapper
          channelLabel={channel.name}
          conditionAttribute={draftConfig.condition_attribute}
          conditionMappings={extra.condition_mappings}
          detectedConditions={detectedConditions}
          disabled={isSaving}
          onAttributeChange={(attr) => setDraftConfig((p) => (p ? { ...p, condition_attribute: attr } : p))}
          onMappingsChange={(next) => updateExtra({ condition_mappings: next })}
        />
      )}
    </ChannelWorkspaceShell>
  );
}
