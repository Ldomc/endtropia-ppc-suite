"use client";

// Endtropia Hub — Nivel 2: KuantoKusta Channel Workspace
// Manages hash32 XML feed, MKP/DUO net commission pricing, category rules, and strict pa_estado mapping

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, AlertTriangle } from "lucide-react";
import { computeKuantoKustaConfigDiff } from "@/lib/marketplaces/configDiff";
import type { ChannelCatalogEntry, ChannelTabId } from "@/lib/marketplaces/channelCatalog";
import {
  computeEffectiveKuantoKustaPct,
  findKkConditionRuleCaseInsensitive,
  type KuantoKustaConfigPublic,
  type KuantoKustaFeedStats,
} from "@/lib/marketplaces/kuantokusta/types";
import { ChannelWorkspaceShell } from "./ChannelWorkspaceShell";
import { CategoryFilterCard } from "./CategoryFilterCard";
import { KuantoKustaConditionMapperCard } from "./KuantoKustaConditionMapperCard";
import { KuantoKustaKmsKeyCard } from "./KuantoKustaKmsKeyCard";
import { KuantoKustaRulesPanel } from "./KuantoKustaRulesPanel";
import { KuantoKustaFeedUrlCard, KuantoKustaSummaryTab } from "./KuantoKustaSettingsCards";
import type { MarketplaceChannelSnapshot } from "./types";

interface KuantoKustaChannelWorkspaceProps {
  storeId: string;
  storeSlug: string;
  channel: ChannelCatalogEntry;
  activeTab: ChannelTabId;
  onTabChange: (tab: ChannelTabId) => void;
  onBackToHub: () => void;
  onSwitchChannel: (channelKey: string) => void;
  onSnapshotUpdate: (snapshot: MarketplaceChannelSnapshot) => void;
}

export function KuantoKustaChannelWorkspace({
  storeId,
  storeSlug,
  channel,
  activeTab,
  onTabChange,
  onBackToHub,
  onSwitchChannel,
  onSnapshotUpdate,
}: KuantoKustaChannelWorkspaceProps) {
  const [savedConfig, setSavedConfig] = useState<KuantoKustaConfigPublic | null>(null);
  const [draftConfig, setDraftConfig] = useState<KuantoKustaConfigPublic | null>(null);
  const [detectedConditions, setDetectedConditions] = useState<string[]>([]);
  const [previewStats, setPreviewStats] = useState<KuantoKustaFeedStats | null>(null);
  const [isRefreshingPreview, setIsRefreshingPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    setIsLoading(true);
    try {
      const [cfgRes, condRes, prevRes] = await Promise.all([
        fetch(`/api/stores/${storeId}/marketplaces/kuantokusta/config`),
        fetch(`/api/stores/${storeId}/marketplaces/kuantokusta/conditions`),
        fetch(`/api/stores/${storeId}/marketplaces/kuantokusta/preview`),
      ]);
      if (cfgRes.ok) {
        const loaded = (await cfgRes.json()).config as KuantoKustaConfigPublic;
        setSavedConfig(loaded);
        setDraftConfig(structuredClone(loaded));
        onSnapshotUpdate({
          channelKey: "kuantokusta",
          enabled: loaded.enabled,
          moduleEnabled: loaded.module_enabled,
          tariffPlan: loaded.extra_settings.tariff_plan,
          effectiveMarkupPct: computeEffectiveKuantoKustaPct(
            loaded.price_markup_pct,
            loaded.extra_settings.include_bnpl,
            loaded.extra_settings.commission_vat_pct
          ),
          categoryFilterMode: loaded.category_filter_mode,
          selectedCategoriesCount: loaded.selected_categories.length,
          mappedConditionsCount: Object.keys(loaded.extra_settings.condition_mappings_kk).length,
        });
      } else {
        setErrorMessage("No se pudo cargar la configuración de KuantoKusta.");
      }
      if (condRes.ok) setDetectedConditions((await condRes.json()).detectedConditions ?? []);
      if (prevRes.ok) setPreviewStats(((await prevRes.json()).stats as KuantoKustaFeedStats) ?? null);
    } catch {
      setErrorMessage("Error de red al cargar KuantoKusta.");
    } finally {
      setIsLoading(false);
    }
  }, [storeId, onSnapshotUpdate]);

  useEffect(() => { fetchConfig(); }, [fetchConfig]);

  const diff = useMemo(() => computeKuantoKustaConfigDiff(savedConfig, draftConfig), [savedConfig, draftConfig]);

  const { unmappedCount, orphanCount } = useMemo(() => {
    if (!draftConfig) return { unmappedCount: 0, orphanCount: 0 };
    const mappings = draftConfig.extra_settings.condition_mappings_kk;
    const detectedLower = new Set(detectedConditions.map((t) => t.trim().toLowerCase()));
    return {
      unmappedCount: detectedConditions.filter((t) => !findKkConditionRuleCaseInsensitive(mappings, t)).length,
      orphanCount: Object.keys(mappings).filter((k) => !detectedLower.has(k.trim().toLowerCase())).length,
    };
  }, [draftConfig, detectedConditions]);

  const handleSave = async () => {
    if (!draftConfig) return;
    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);
    try {
      const { enabled, condition_attribute, ean_priority, require_valid_ean, category_filter_mode, selected_categories, price_markup_pct, price_strategy, round_strategy, min_stock_threshold, extra_settings } = draftConfig;
      const res = await fetch(`/api/stores/${storeId}/marketplaces/kuantokusta/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled, condition_attribute, ean_priority, require_valid_ean, category_filter_mode,
          selected_categories, price_markup_pct, price_strategy, round_strategy, min_stock_threshold, extra_settings,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Error al guardar configuración de KuantoKusta.");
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

  const refreshPreview = useCallback(async () => {
    setIsRefreshingPreview(true);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/kuantokusta/preview`, { cache: "no-store" });
      if (res.ok) setPreviewStats(((await res.json()).stats as KuantoKustaFeedStats) ?? null);
    } finally {
      setIsRefreshingPreview(false);
    }
  }, [storeId]);

  if (isLoading || !draftConfig) {
    return (
      <div className="max-w-6xl mx-auto rounded-2xl border border-border/70 bg-card p-12 text-center text-xs text-muted-foreground animate-pulse">
        Cargando configuración de KuantoKusta...
      </div>
    );
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const extra = draftConfig.extra_settings;
  const effectiveBasePct = computeEffectiveKuantoKustaPct(
    draftConfig.price_markup_pct, extra.include_bnpl, extra.commission_vat_pct
  );
  const feedUrl = draftConfig.feed_token
    ? `${origin}/api/feeds/kuantokusta/${encodeURIComponent(storeSlug)}_${encodeURIComponent(draftConfig.feed_token)}.xml`
    : "Solo propietarios/admins pueden ver la URL privada del feed.";

  const updateConfig = (patch: Partial<KuantoKustaConfigPublic>) =>
    setDraftConfig((prev) => (prev ? { ...prev, ...patch } : prev));
  const updateExtra = (patch: Partial<KuantoKustaConfigPublic["extra_settings"]>) =>
    setDraftConfig((prev) => (prev ? { ...prev, extra_settings: { ...prev.extra_settings, ...patch } } : prev));

  const handleCopyUrl = async () => {
    if (!draftConfig.feed_token) return;
    await navigator.clipboard.writeText(feedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRotateUrl = async () => {
    if (!window.confirm("¿Rotar la URL segura del feed? La URL anterior dejará de funcionar y tendrás que actualizarla en KuantoKusta.")) {
      return;
    }
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/kuantokusta/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regenerate_feed_token: true }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.feed_token) throw new Error(json.error || "No se pudo rotar la URL del feed.");
      const nextToken = String(json.feed_token);
      setSavedConfig((prev) => (prev ? { ...prev, has_feed_token: true, feed_token: nextToken } : prev));
      setDraftConfig((prev) => (prev ? { ...prev, has_feed_token: true, feed_token: nextToken } : prev));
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
      subtitle={`Feed XML privado · Plan ${extra.tariff_plan.toUpperCase()} (${effectiveBasePct.toFixed(2).replace(".", ",")}% neto)`}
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
                  El módulo <strong>KuantoKusta</strong> está desactivado en Gobernanza Global. Actívalo en Super Admin para que el Feed XML responda.
                </span>
              </div>
              <Link href="/admin" className="font-semibold underline hover:opacity-80">Ir a /admin →</Link>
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
        <KuantoKustaSummaryTab
          config={draftConfig} effectiveBasePct={effectiveBasePct} feedUrl={feedUrl} copied={copied}
          detectedCount={detectedConditions.length} unmappedCount={unmappedCount} orphanCount={orphanCount}
          previewStats={previewStats} isRefreshingPreview={isRefreshingPreview}
          onRefreshPreview={refreshPreview} onCopyUrl={handleCopyUrl} onNavigateTab={onTabChange}
        />
      )}

      {activeTab === "publicacion" && (
        <div className="space-y-6">
          <KuantoKustaFeedUrlCard
            feedUrl={feedUrl} hasToken={Boolean(draftConfig.feed_token)} copied={copied} isSaving={isSaving}
            idSuffix={extra.id_suffix} defaultFamily={extra.default_family}
            stripTitleAfterDash={extra.strip_title_after_dash} changedFields={diff.changedFields}
            onCopy={handleCopyUrl} onRotate={handleRotateUrl} onUpdateExtra={updateExtra}
          />
          <KuantoKustaKmsKeyCard
            storeId={storeId} hasKmsKey={Boolean(draftConfig.has_kms_api_key)}
            kmsKeyLast4={draftConfig.kms_api_key_last4 ?? null} kmsEnvironment={extra.kms_environment}
            disabled={isSaving} onUpdated={fetchConfig}
          />
          <CategoryFilterCard
            categoryFilterMode={draftConfig.category_filter_mode} selectedCategories={draftConfig.selected_categories}
            onChange={(patch) => updateConfig(patch)} storeId={storeId} disabled={isSaving} isOpen={true}
          />
        </div>
      )}

      {activeTab === "reglas" && (
        <KuantoKustaRulesPanel
          storeId={storeId} config={draftConfig} changedFields={diff.changedFields}
          disabled={isSaving} onUpdateConfig={updateConfig} onUpdateExtra={updateExtra}
        />
      )}

      {activeTab === "mapeo" && (
        <KuantoKustaConditionMapperCard
          conditionAttribute={draftConfig.condition_attribute} detectedConditions={detectedConditions}
          mappings={extra.condition_mappings_kk} onAttributeChange={(attr) => updateConfig({ condition_attribute: attr })}
          onMappingsChange={(nextMappings) => updateExtra({ condition_mappings_kk: nextMappings })}
          disabled={isSaving} isOpen={true}
        />
      )}
    </ChannelWorkspaceShell>
  );
}
