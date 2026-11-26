"use client";

// Endtropia Hub — Nivel 2: Idealo (CPC) Channel Workspace
// Preserves 100% of Idealo XML feed, hash32 rotation, CPC/shipping rules, condition mapping, categories & forensic audit

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, AlertTriangle } from "lucide-react";
import { computeIdealoConfigDiff } from "@/lib/marketplaces/configDiff";
import type { ChannelCatalogEntry, ChannelTabId } from "@/lib/marketplaces/channelCatalog";
import { findConditionRuleCaseInsensitive, type IdealoConfigPublic } from "@/lib/marketplaces/idealo/types";
import { ChannelWorkspaceShell } from "./ChannelWorkspaceShell";
import { CategoryFilterCard } from "./CategoryFilterCard";
import { IdealoClickAuditCard } from "./IdealoClickAuditCard";
import { IdealoConditionMapperCard } from "./IdealoConditionMapperCard";
import { IdealoFeedUrlCard, IdealoRulesTab } from "./IdealoSettingsCards";
import { IdealoSummaryTab } from "./IdealoSummaryTab";
import type { MarketplaceChannelSnapshot } from "./types";

interface IdealoChannelWorkspaceProps {
  storeId: string;
  storeSlug: string;
  channel: ChannelCatalogEntry;
  activeTab: ChannelTabId;
  onTabChange: (tab: ChannelTabId) => void;
  onBackToHub: () => void;
  onSwitchChannel: (channelKey: string) => void;
  onSnapshotUpdate: (snapshot: MarketplaceChannelSnapshot) => void;
}

export function IdealoChannelWorkspace({
  storeId,
  storeSlug,
  channel,
  activeTab,
  onTabChange,
  onBackToHub,
  onSwitchChannel,
  onSnapshotUpdate,
}: IdealoChannelWorkspaceProps) {
  const [savedConfig, setSavedConfig] = useState<IdealoConfigPublic | null>(null);
  const [draftConfig, setDraftConfig] = useState<IdealoConfigPublic | null>(null);
  const [detectedConditions, setDetectedConditions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    setIsLoading(true);
    try {
      const [cfgRes, condRes] = await Promise.all([
        fetch(`/api/stores/${storeId}/marketplaces/idealo/config`),
        fetch(`/api/stores/${storeId}/marketplaces/idealo/conditions`),
      ]);
      if (cfgRes.ok) {
        const loaded = (await cfgRes.json()).config as IdealoConfigPublic;
        setSavedConfig(loaded);
        setDraftConfig(structuredClone(loaded));
        onSnapshotUpdate({
          channelKey: "idealo",
          enabled: loaded.enabled,
          moduleEnabled: loaded.module_enabled,
          cpcEur: loaded.extra_settings.cpc_eur,
          useClickTracker: loaded.extra_settings.use_click_tracker,
          categoryFilterMode: loaded.category_filter_mode,
          selectedCategoriesCount: loaded.selected_categories.length,
          mappedConditionsCount: Object.keys(loaded.extra_settings.condition_mappings_idealo).length,
        });
      } else {
        setErrorMessage("No se pudo cargar la configuración de Idealo.");
      }
      if (condRes.ok) setDetectedConditions((await condRes.json()).detectedConditions ?? []);
    } catch {
      setErrorMessage("Error de red al cargar Idealo.");
    } finally {
      setIsLoading(false);
    }
  }, [storeId, onSnapshotUpdate]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const diff = useMemo(() => computeIdealoConfigDiff(savedConfig, draftConfig), [savedConfig, draftConfig]);

  const { unmappedCount, orphanCount } = useMemo(() => {
    if (!draftConfig) return { unmappedCount: 0, orphanCount: 0 };
    const mappings = draftConfig.extra_settings.condition_mappings_idealo;
    const detectedLower = new Set(detectedConditions.map((t) => t.trim().toLowerCase()));
    return {
      unmappedCount: detectedConditions.filter((t) => !findConditionRuleCaseInsensitive(mappings, t)).length,
      orphanCount: Object.keys(mappings).filter((k) => !detectedLower.has(k.trim().toLowerCase())).length,
    };
  }, [draftConfig, detectedConditions]);

  const handleSave = async () => {
    if (!draftConfig) return;
    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/idealo/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: draftConfig.enabled,
          condition_attribute: draftConfig.condition_attribute,
          ean_priority: draftConfig.ean_priority,
          require_valid_ean: draftConfig.require_valid_ean,
          category_filter_mode: draftConfig.category_filter_mode,
          selected_categories: draftConfig.selected_categories,
          min_stock_threshold: draftConfig.min_stock_threshold,
          extra_settings: { ...draftConfig.extra_settings, require_feed_token: true },
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Error al guardar configuración de Idealo.");
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      await fetchConfig();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    if (!savedConfig) return;
    setDraftConfig(structuredClone(savedConfig));
    setErrorMessage(null);
  };

  if (isLoading || !draftConfig) {
    return (
      <div className="max-w-6xl mx-auto rounded-2xl border border-border/70 bg-card p-12 text-center text-xs text-muted-foreground animate-pulse">
        Cargando configuración de Idealo...
      </div>
    );
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const extra = draftConfig.extra_settings;
  const feedUrl = draftConfig.feed_token
    ? `${origin}/api/feeds/idealo/${encodeURIComponent(storeSlug)}_${encodeURIComponent(draftConfig.feed_token)}.xml`
    : "Solo propietarios/admins pueden ver la URL privada del feed.";

  const updateConfig = (patch: Partial<IdealoConfigPublic>) =>
    setDraftConfig((prev) => (prev ? { ...prev, ...patch } : prev));
  const updateExtra = (patch: Partial<IdealoConfigPublic["extra_settings"]>) =>
    setDraftConfig((prev) => (prev ? { ...prev, extra_settings: { ...prev.extra_settings, ...patch } } : prev));

  const handleCopyUrl = async () => {
    if (!draftConfig.feed_token) return;
    await navigator.clipboard.writeText(feedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRotateUrl = async () => {
    if (!window.confirm("¿Rotar la URL segura del feed? La URL anterior dejará de funcionar y tendrás que pegar la nueva en Idealo.")) return;
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/idealo/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regenerate_feed_token: true }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.feed_token) throw new Error(json.error || "No se pudo rotar la URL del feed.");
      const applyToken = (prev: IdealoConfigPublic | null) =>
        prev ? { ...prev, has_feed_token: true, feed_token: String(json.feed_token) } : prev;
      setSavedConfig(applyToken);
      setDraftConfig(applyToken);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error al rotar la URL.");
    } finally {
      setIsSaving(false);
    }
  };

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
      subtitle={`Feed XML en tiempo real · CPC ${extra.cpc_eur.toFixed(2).replace(".", ",")} €`}
      enabled={draftConfig.enabled}
      enabledLabel="Feed activo"
      onToggleEnabled={(next) => updateConfig({ enabled: next })}
      unsavedCount={diff.totalChanges}
      unsavedByTab={diff.byTab}
      alertTabs={{ mapeo: unmappedCount > 0 || orphanCount > 0 }}
      isSaving={isSaving}
      saveSuccess={saveSuccess}
      onSave={() => handleSave()}
      onDiscard={handleDiscard}
      banner={
        <>
          {!draftConfig.module_enabled && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  El módulo <strong>Idealo (CPC)</strong> está desactivado en Gobernanza Global. Actívalo en Super Admin para que el Feed XML responda.
                </span>
              </div>
              <Link href="/admin" className="font-semibold underline hover:opacity-80">
                Ir a /admin →
              </Link>
            </div>
          )}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </>
      }
    >
      {activeTab === "resumen" && (
        <IdealoSummaryTab
          config={draftConfig}
          feedUrl={feedUrl}
          copied={copied}
          detectedCount={detectedConditions.length}
          unmappedCount={unmappedCount}
          orphanCount={orphanCount}
          onCopyUrl={handleCopyUrl}
          onNavigateTab={onTabChange}
        />
      )}

      {activeTab === "publicacion" && (
        <div className="space-y-6">
          <IdealoFeedUrlCard
            feedUrl={feedUrl}
            hasToken={Boolean(draftConfig.feed_token)}
            copied={copied}
            isSaving={isSaving}
            useClickTracker={extra.use_click_tracker}
            stripTitleAfterDash={extra.strip_title_after_dash}
            onCopy={handleCopyUrl}
            onRotate={handleRotateUrl}
            onUpdateExtra={updateExtra}
          />
          <CategoryFilterCard
            categoryFilterMode={draftConfig.category_filter_mode}
            selectedCategories={draftConfig.selected_categories}
            onChange={(patch) => updateConfig(patch)}
            storeId={storeId}
            disabled={isSaving}
            isOpen={true}
          />
        </div>
      )}

      {activeTab === "reglas" && (
        <IdealoRulesTab
          config={draftConfig}
          changedFields={diff.changedFields}
          onUpdateConfig={updateConfig}
          onUpdateExtra={updateExtra}
        />
      )}

      {activeTab === "mapeo" && (
        <IdealoConditionMapperCard
          conditionAttribute={draftConfig.condition_attribute}
          detectedConditions={detectedConditions}
          mappings={extra.condition_mappings_idealo}
          onAttributeChange={(attr) => updateConfig({ condition_attribute: attr })}
          onMappingsChange={(nextMappings) => updateExtra({ condition_mappings_idealo: nextMappings })}
          disabled={isSaving}
          isOpen={true}
        />
      )}

      {activeTab === "rendimiento" && (
        <IdealoClickAuditCard storeId={storeId} cpcEur={extra.cpc_eur} />
      )}
    </ChannelWorkspaceShell>
  );
}
