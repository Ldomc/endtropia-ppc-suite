"use client";

// Endtropia Hub — Idealo (CPC) Channel Configuration & Capability Feed URL Panel
// Manages mandatory hash32 XML feed URL, configurable CPC, dynamic condition mapping, and category filter

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, Copy, ExternalLink, Link2, RefreshCw, Save, ShieldCheck, AlertCircle, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import { CategoryFilterCard } from "./CategoryFilterCard";
import { IdealoClickAuditCard } from "./IdealoClickAuditCard";
import { IdealoConditionMapperCard } from "./IdealoConditionMapperCard";
import type { IdealoConfigPublic } from "@/lib/marketplaces/idealo/types";

interface IdealoChannelPanelProps {
  storeId: string;
  storeSlug: string;
}

export function IdealoChannelPanel({ storeId, storeSlug }: IdealoChannelPanelProps) {
  const [config, setConfig] = useState<IdealoConfigPublic | null>(null);
  const [detectedConditions, setDetectedConditions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFilterOpen, setIsFilterOpen] = usePersistentState<boolean>("et_idealo_catfilter_open", false);
  const [isCondsOpen, setIsCondsOpen] = usePersistentState<boolean>("et_idealo_conds_open", true);

  const fetchConfig = useCallback(async () => {
    setIsLoading(true);
    try {
      const [cfgRes, condRes] = await Promise.all([
        fetch(`/api/stores/${storeId}/marketplaces/idealo/config`),
        fetch(`/api/stores/${storeId}/marketplaces/idealo/conditions`),
      ]);
      if (cfgRes.ok) setConfig((await cfgRes.json()).config as IdealoConfigPublic);
      else setErrorMessage("No se pudo cargar la configuración de Idealo.");
      if (condRes.ok) setDetectedConditions((await condRes.json()).detectedConditions ?? []);
    } catch {
      setErrorMessage("Error de red al cargar Idealo.");
    } finally {
      setIsLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleSave = async (opts?: { regenerateToken?: boolean }) => {
    if (!config) return;
    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/idealo/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: config.enabled,
          condition_attribute: config.condition_attribute,
          ean_priority: config.ean_priority,
          require_valid_ean: config.require_valid_ean,
          category_filter_mode: config.category_filter_mode,
          selected_categories: config.selected_categories,
          min_stock_threshold: config.min_stock_threshold,
          extra_settings: { ...config.extra_settings, require_feed_token: true },
          regenerate_feed_token: opts?.regenerateToken ?? false,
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

  if (isLoading || !config) {
    return (
      <div className="rounded-xl border border-border/70 bg-card p-10 text-center text-xs text-muted-foreground animate-pulse">
        Cargando configuración de Idealo...
      </div>
    );
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const extra = config.extra_settings;
  const feedUrl = config.feed_token
    ? `${origin}/api/feeds/idealo/${encodeURIComponent(storeSlug)}_${encodeURIComponent(config.feed_token)}.xml`
    : "Solo propietarios/admins pueden ver la URL privada del feed.";

  const updateExtra = (patch: Partial<IdealoConfigPublic["extra_settings"]>) => {
    setConfig((prev) => (prev ? { ...prev, extra_settings: { ...prev.extra_settings, ...patch } } : prev));
  };

  const handleCopyUrl = async () => {
    if (!config.feed_token) return;
    await navigator.clipboard.writeText(feedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRotateUrl = () => {
    if (window.confirm("¿Rotar la URL segura del feed? La URL anterior dejará de funcionar y tendrás que pegar la nueva en Idealo.")) {
      handleSave({ regenerateToken: true });
    }
  };

  const inputCls = "w-full rounded-lg border border-border/70 bg-background px-3 py-2 text-xs";

  return (
    <div className="space-y-6">
      {!config.module_enabled && (
        <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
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
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <IdealoClickAuditCard storeId={storeId} cpcEur={extra.cpc_eur} />

      <div className="rounded-xl border border-border/70 bg-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link2 className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">Feed XML Idealo (URL Privada)</h2>
            <Badge variant="outline" className="text-[11px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 gap-1">
              <ShieldCheck className="h-3 w-3" /> Protegida (hash32)
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={config.enabled} onChange={(e) => setConfig({ ...config, enabled: e.target.checked })} className="rounded border-border" />
              Feed activo
            </label>
            {saveSuccess && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" /> Guardado
              </span>
            )}
            <button type="button" disabled={isSaving} onClick={() => handleSave()} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors">
              <Save className="h-3.5 w-3.5" />
              {isSaving ? "Guardando..." : "Guardar Idealo"}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input type="text" readOnly value={feedUrl} className="flex-1 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs font-mono text-foreground" />
          <button type="button" disabled={!config.feed_token} onClick={handleCopyUrl} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border/70 bg-background text-xs font-medium hover:bg-muted disabled:opacity-40 transition-colors">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copiada" : "Copiar URL"}
          </button>
          {config.feed_token && (
            <a href={feedUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border/70 bg-background text-xs font-medium hover:bg-muted transition-colors">
              <ExternalLink className="h-3.5 w-3.5" />
              Probar XML
            </a>
          )}
          {config.feed_token && (
            <button type="button" disabled={isSaving} onClick={handleRotateUrl} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border/70 bg-background text-xs font-medium hover:bg-muted disabled:opacity-40 transition-colors">
              <RefreshCw className="h-3.5 w-3.5" />
              Rotar URL
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-border/50 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={extra.use_click_tracker} onChange={(e) => updateExtra({ use_click_tracker: e.target.checked })} className="rounded border-border" />
            Usar Click Tracker (/c/idealo/...)
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={extra.strip_title_after_dash} onChange={(e) => updateExtra({ strip_title_after_dash: e.target.checked })} className="rounded border-border" />
            Cortar todos los títulos tras &quot; - &quot;
          </label>
        </div>
      </div>

      <div className="rounded-xl border border-border/70 bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Reglas CPC, Envío y Stock</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <label className="space-y-1">
            <span className="text-muted-foreground font-medium">Coste por Clic — CPC (€)</span>
            <input type="number" step="0.01" min="0" max="50" value={extra.cpc_eur} onChange={(e) => updateExtra({ cpc_eur: Number(e.target.value) })} className={inputCls} />
          </label>
          <label className="space-y-1">
            <span className="text-muted-foreground font-medium">Envío estándar (€)</span>
            <input type="number" step="0.01" min="0" value={extra.shipping_cost_eur} onChange={(e) => updateExtra({ shipping_cost_eur: Number(e.target.value) })} className={inputCls} />
          </label>
          <label className="space-y-1">
            <span className="text-muted-foreground font-medium">Envío gratis desde (€)</span>
            <input type="number" step="1" min="0" value={extra.free_shipping_threshold_eur} onChange={(e) => updateExtra({ free_shipping_threshold_eur: Number(e.target.value) })} className={inputCls} />
          </label>
          <label className="space-y-1">
            <span className="text-muted-foreground font-medium">Plazo de entrega</span>
            <input type="text" value={extra.delivery_time} onChange={(e) => updateExtra({ delivery_time: e.target.value })} className={inputCls} />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2 border-t border-border/50">
          <label className="space-y-1">
            <span className="text-muted-foreground font-medium">Stock mínimo para publicar</span>
            <input type="number" min="1" value={config.min_stock_threshold} onChange={(e) => setConfig({ ...config, min_stock_threshold: Math.max(1, Number(e.target.value) || 1) })} className={inputCls} />
          </label>
          <label className="space-y-1">
            <span className="text-muted-foreground font-medium">UTM Campaign</span>
            <input type="text" value={extra.utm_campaign} onChange={(e) => updateExtra({ utm_campaign: e.target.value })} className={inputCls} />
          </label>
          <label className="inline-flex items-center gap-2 self-end pb-2 cursor-pointer">
            <input type="checkbox" checked={config.require_valid_ean} onChange={(e) => setConfig({ ...config, require_valid_ean: e.target.checked })} className="rounded border-border" />
            Exigir EAN válido (8/12/13/14 dígitos)
          </label>
        </div>
      </div>

      <IdealoConditionMapperCard
        conditionAttribute={config.condition_attribute}
        detectedConditions={detectedConditions}
        mappings={extra.condition_mappings_idealo}
        onAttributeChange={(attr) => setConfig((prev) => (prev ? { ...prev, condition_attribute: attr } : prev))}
        onMappingsChange={(nextMappings) => updateExtra({ condition_mappings_idealo: nextMappings })}
        disabled={isSaving}
        isOpen={isCondsOpen}
        onToggle={() => setIsCondsOpen((prev) => !prev)}
      />

      <CategoryFilterCard
        categoryFilterMode={config.category_filter_mode}
        selectedCategories={config.selected_categories}
        onChange={(patch) => setConfig((prev) => (prev ? { ...prev, ...patch } : prev))}
        storeId={storeId}
        disabled={isSaving}
        isOpen={isFilterOpen}
        onToggle={() => setIsFilterOpen((prev) => !prev)}
      />
    </div>
  );
}
