"use client";

// Endtropia Hub — Marketplaces Main Section Container
// Coordinates channel selection, configuration autosave, condition mapping, and Mirakl sync

import { useCallback, useEffect, useState } from "react";
import { ShoppingBag, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import { PcComponentesConfigCard } from "./PcComponentesConfigCard";
import { CategoryFilterCard } from "./CategoryFilterCard";
import { ConditionMapperCard } from "./ConditionMapperCard";
import { PricingMarginCard } from "./PricingMarginCard";
import { CategoryCommissionsCard } from "./CategoryCommissionsCard";
import { SyncStatusCard } from "./SyncStatusCard";
import type { ConditionOption, MarketplaceSectionProps } from "./types";
import type { StoreMarketplaceConfigPublic, SyncSummary } from "@/lib/marketplaces/mirakl/types";

export function MarketplaceSection({ storeId }: MarketplaceSectionProps) {
  const [selectedChannel, setSelectedChannel] = useState<"pccomponentes" | "mediamarkt" | "worten">("pccomponentes");
  const [config, setConfig] = useState<StoreMarketplaceConfigPublic | null>(null);
  const [detectedConditions, setDetectedConditions] = useState<string[]>([]);
  const [officialStates, setOfficialStates] = useState<ConditionOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Accordion state persisted in localStorage
  const [isCredsOpen, setIsCredsOpen] = usePersistentState<boolean>("et_mkp_creds_open", false);
  const [isFilterOpen, setIsFilterOpen] = usePersistentState<boolean>("et_mkp_catfilter_open", false);
  const [isConditionsOpen, setIsConditionsOpen] = usePersistentState<boolean>("et_mkp_conds_open", false);
  const [isPricingOpen, setIsPricingOpen] = usePersistentState<boolean>("et_mkp_pricing_open", false);
  const [isCatCommissionsOpen, setIsCatCommissionsOpen] = usePersistentState<boolean>("et_mkp_catcomm_open", false);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [configRes, condRes] = await Promise.all([
        fetch(`/api/stores/${storeId}/marketplaces/${selectedChannel}/config`),
        fetch(`/api/stores/${storeId}/marketplaces/${selectedChannel}/conditions`),
      ]);
      if (configRes.ok) setConfig((await configRes.json()).config);
      if (condRes.ok) {
        const json = await condRes.json();
        setDetectedConditions(json.detectedConditions ?? []);
        setOfficialStates(json.officialMiraklStates ?? []);
      }
    } catch {
      setErrorMessage("Error al conectar con el servidor.");
    } finally {
      setIsLoading(false);
    }
  }, [storeId, selectedChannel]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Poll status while running
  useEffect(() => {
    if (config?.last_sync_status !== "running") return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/stores/${storeId}/marketplaces/${selectedChannel}/status`);
        if (res.ok) {
          const data = await res.json();
          setConfig((prev) => (prev ? { ...prev, last_sync_status: data.status, last_sync_summary: data.summary } : prev));
          if (data.status !== "running") clearInterval(interval);
        }
      } catch { /* silent */ }
    }, 10000);
    return () => clearInterval(interval);
  }, [config?.last_sync_status, storeId, selectedChannel]);

  const handleSave = async (patchToApply?: Partial<StoreMarketplaceConfigPublic> & { api_key?: string }) => {
    if (!config) return;
    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);
    const updated = { ...config, ...patchToApply };
    if (patchToApply) setConfig(updated);

    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/${selectedChannel}/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patchToApply ? { ...updated, api_key: patchToApply.api_key } : updated),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "No se pudo guardar la configuración.");
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      fetchData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTriggerSync = async () => {
    setIsSyncing(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/${selectedChannel}/sync`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Falló la sincronización con PcComponentes.");
      setConfig((prev) =>
        prev
          ? { ...prev, last_sync_at: new Date().toISOString(), last_sync_status: "running", last_sync_summary: json.summary as SyncSummary }
          : prev
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error al sincronizar.");
    } finally {
      setIsSyncing(false);
    }
  };

  if (isLoading || !config) {
    return (
      <div className="rounded-xl border border-border/70 bg-card p-12 text-center text-muted-foreground animate-pulse">
        Cargando configuración de marketplaces...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Header & Save Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-bold tracking-tight text-foreground">Gestión de Marketplaces</h1>
            <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">Mirakl Hub</Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Publicación automatizada de ofertas, mapeo dinámico de condiciones y protección de inventario.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {saveSuccess && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
              <CheckCircle2 className="h-4 w-4" /> Guardado
            </span>
          )}
          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSave()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {isSaving ? "Guardando..." : "Guardar Reglas"}
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Channel Switcher Tabs */}
      <div className="flex gap-2 border-b border-border/60 pb-2">
        <button
          type="button"
          onClick={() => setSelectedChannel("pccomponentes")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            selectedChannel === "pccomponentes"
              ? "bg-primary/10 text-primary border border-primary/30"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          <span>PcComponentes</span>
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
        </button>
        <button type="button" disabled className="px-4 py-2 text-xs font-medium rounded-lg text-muted-foreground/40 cursor-not-allowed flex items-center gap-2">
          <span>MediaMarkt</span>
          <Badge variant="outline" className="text-[10px] py-0 px-1 opacity-60">Fase 5B</Badge>
        </button>
        <button type="button" disabled className="px-4 py-2 text-xs font-medium rounded-lg text-muted-foreground/40 cursor-not-allowed flex items-center gap-2">
          <span>Worten</span>
          <Badge variant="outline" className="text-[10px] py-0 px-1 opacity-60">Fase 5B</Badge>
        </button>
      </div>

      {/* Main Channel Panes: SYNC AT TOP, THEN COLLAPSIBLE CONFIG CARDS */}
      {selectedChannel === "pccomponentes" && (
        <div className="space-y-6">
          {/* 1. PUBLICACIÓN & SINCRONIZACIÓN (PRIMARY EXECUTIVE CARD AT TOP) */}
          <SyncStatusCard
            syncStatus={config.last_sync_status}
            lastSyncAt={config.last_sync_at}
            summary={config.last_sync_summary}
            onTriggerSync={handleTriggerSync}
            isSyncing={isSyncing}
            storeId={storeId}
            channelKey={selectedChannel}
          />

          {/* 2. CREDENCIALES & ENTORNO (COLLAPSIBLE) */}
          <PcComponentesConfigCard
            config={config}
            onChange={(patch) => handleSave(patch)}
            disabled={isSaving}
            isOpen={isCredsOpen}
            onToggle={() => setIsCredsOpen((prev) => !prev)}
          />

          {/* 3. FILTRO DE CATEGORÍAS (COLLAPSIBLE) */}
          <CategoryFilterCard
            categoryFilterMode={config.category_filter_mode}
            selectedCategories={config.selected_categories}
            onChange={(patch) => setConfig((prev) => (prev ? { ...prev, ...patch } : prev))}
            storeId={storeId}
            disabled={isSaving}
            isOpen={isFilterOpen}
            onToggle={() => setIsFilterOpen((prev) => !prev)}
          />

          {/* 4. MAPEO DE ESTADOS Y CONDICIONES (COLLAPSIBLE) */}
          <ConditionMapperCard
            conditionAttribute={config.condition_attribute}
            conditionMappings={config.condition_mappings}
            detectedConditions={detectedConditions}
            officialStates={officialStates}
            onAttributeChange={(attr) => setConfig((prev) => (prev ? { ...prev, condition_attribute: attr } : prev))}
            onMappingChange={(name, code) =>
              setConfig((prev) => (prev ? { ...prev, condition_mappings: { ...prev.condition_mappings, [name]: code } } : prev))
            }
            onRemoveMapping={(name) =>
              setConfig((prev) => {
                if (!prev) return prev;
                const next = { ...prev.condition_mappings };
                delete next[name];
                return { ...prev, condition_mappings: next };
              })
            }
            onAddCustomMapping={(name, code) =>
              setConfig((prev) => (prev ? { ...prev, condition_mappings: { ...prev.condition_mappings, [name]: code } } : prev))
            }
            disabled={isSaving}
            isOpen={isConditionsOpen}
            onToggle={() => setIsConditionsOpen((prev) => !prev)}
          />

          {/* 4. REGLAS DE MARGEN, REDONDEO Y SEGURIDAD (COLLAPSIBLE) */}
          <PricingMarginCard
            priceMarkupPct={config.price_markup_pct}
            priceStrategy={config.price_strategy}
            roundStrategy={config.round_strategy}
            minStockThreshold={config.min_stock_threshold}
            leadtimeToShip={config.leadtime_to_ship}
            requireValidEan={config.require_valid_ean}
            onChange={(patch) => setConfig((prev) => (prev ? { ...prev, ...patch } : prev))}
            disabled={isSaving}
            isOpen={isPricingOpen}
            onToggle={() => setIsPricingOpen((prev) => !prev)}
          />

          {/* 5. COMISIONES POR CATEGORÍA (COLLAPSIBLE) */}
          <CategoryCommissionsCard
            categoryMargins={(config.extra_settings?.category_margins as Record<string, { rate_new: number; rate_refurbished?: number }>) || {}}
            defaultMarkupPct={config.price_markup_pct}
            storeId={storeId}
            onChange={(categoryMargins) =>
              setConfig((prev) =>
                prev
                  ? {
                      ...prev,
                      extra_settings: { ...(prev.extra_settings || {}), category_margins: categoryMargins },
                    }
                  : prev
              )
            }
            disabled={isSaving}
            isOpen={isCatCommissionsOpen}
            onToggle={() => setIsCatCommissionsOpen((prev) => !prev)}
          />
        </div>
      )}
    </div>
  );
}
