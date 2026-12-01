"use client";

// Endtropia Hub — KuantoKusta Summary Tab & Publication Feed URL Card
// Extracted to keep KuantoKustaChannelWorkspace modular and strictly <= 300 lines

import { AlertTriangle, ArrowRight, Check, Copy, ExternalLink, RefreshCw, UploadCloud } from "lucide-react";
import type { ChannelTabId } from "@/lib/marketplaces/channelCatalog";
import type { KuantoKustaConfigPublic, KuantoKustaFeedStats } from "@/lib/marketplaces/kuantokusta/types";
import { KuantoKustaBackofficeLinksCard } from "./KuantoKustaBackofficeLinksCard";

export { KuantoKustaFeedUrlCard } from "./KuantoKustaFeedUrlCard";

interface KuantoKustaSummaryTabProps {
  config: KuantoKustaConfigPublic;
  effectiveBasePct: number;
  feedUrl: string;
  copied: boolean;
  detectedCount: number;
  unmappedCount: number;
  orphanCount: number;
  previewStats: KuantoKustaFeedStats | null;
  isRefreshingPreview?: boolean;
  onRefreshPreview: () => void;
  onCopyUrl: () => void;
  onNavigateTab: (tab: ChannelTabId) => void;
}

export function KuantoKustaSummaryTab({
  config,
  effectiveBasePct,
  feedUrl,
  copied,
  detectedCount,
  unmappedCount,
  orphanCount,
  previewStats,
  isRefreshingPreview,
  onRefreshPreview,
  onCopyUrl,
  onNavigateTab,
}: KuantoKustaSummaryTabProps) {
  const extra = config.extra_settings;
  const categoryRulesCount = Object.keys(extra.category_margins).length;

  return (
    <div className="space-y-5">
      {(unmappedCount > 0 || orphanCount > 0) && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {unmappedCount > 0 && (
                <>
                  <strong>{unmappedCount}</strong> estados en stock sin mapear (se omiten del XML).{" "}
                </>
              )}
              {orphanCount > 0 && (
                <>
                  <strong>{orphanCount}</strong> estados obsoletos en la tabla de mapeo.
                </>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("mapeo")}
            className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80 cursor-pointer"
          >
            <span>Revisar mapeo</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-1">
          <span className="text-xs text-muted-foreground">Plan &amp; Comisión neta base</span>
          <div className="text-2xl font-bold font-mono text-foreground">
            {extra.tariff_plan.toUpperCase()} · {effectiveBasePct.toFixed(2).replace(".", ",")}%
          </div>
          <p className="text-[11px] text-muted-foreground">
            Base {config.price_markup_pct}%{extra.include_bnpl ? " + 1% BNPL" : ""}
            {extra.commission_vat_pct > 0 ? ` · IVA ${extra.commission_vat_pct}%` : ""} · {categoryRulesCount} reglas de categoría
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-1">
          <span className="text-xs text-muted-foreground">Estados en stock ({config.condition_attribute})</span>
          <div className="text-2xl font-bold text-foreground">
            {detectedCount - unmappedCount} / {detectedCount}
          </div>
          <p className="text-[11px] text-muted-foreground">
            {unmappedCount === 0 ? "Todos los estados activos mapeados" : `${unmappedCount} pendientes de asignar`}
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-1">
          <span className="text-xs text-muted-foreground">Envío &amp; Entrega</span>
          <div className="text-2xl font-bold font-mono text-foreground">
            {extra.shipping_cost_eur.toFixed(2).replace(".", ",")} €
          </div>
          <p className="text-[11px] text-muted-foreground">
            Gratis ≥ {extra.free_shipping_threshold_eur} € · Plazo {extra.delivery_time} d
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border/70 bg-card p-6 space-y-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <UploadCloud className="h-4 w-4 text-primary" />
              <h3 className="font-semibold text-foreground text-base">Publicación &amp; Sincronización</h3>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Feed XML privado <code className="font-mono">hash32</code> en tiempo real (sin FTP)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isRefreshingPreview}
              onClick={onRefreshPreview}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshingPreview ? "animate-spin" : ""}`} />
              <span>{isRefreshingPreview ? "Calculando..." : "Actualizar diagnóstico"}</span>
            </button>
            <button
              type="button"
              disabled={!config.feed_token}
              onClick={onCopyUrl}
              className="min-h-[34px] px-3 rounded-xl border border-border/80 bg-background text-xs font-medium hover:bg-muted disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copiada" : "Copiar URL"}</span>
            </button>
            {config.feed_token && (
              <a
                href={feedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[34px] px-3 rounded-xl border border-border/80 bg-background text-xs font-medium hover:bg-muted inline-flex items-center gap-1.5"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Probar XML</span>
              </a>
            )}
          </div>
        </div>

        <p className="text-xs font-mono text-muted-foreground truncate bg-muted/40 rounded-lg px-3 py-2 border border-border/50">
          {feedUrl}
        </p>

        {previewStats && (
          <div className="space-y-3">
            {previewStats.exported === 0 && previewStats.skippedUnmappedCondition > 0 && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                <span>
                  El feed XML está vacío porque <strong>{previewStats.skippedUnmappedCondition}</strong> productos con stock tienen un estado sin mapear.
                </span>
                <button type="button" onClick={() => onNavigateTab("mapeo")} className="font-semibold underline cursor-pointer">
                  Ir a Mapeo de estados →
                </button>
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                <div className="text-muted-foreground">Exportados en XML</div>
                <div className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">{previewStats.exported}</div>
              </div>
              <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                <div className="text-muted-foreground">Omitidos (sin stock)</div>
                <div className="text-base font-bold font-mono text-foreground mt-0.5">{previewStats.skippedOutOfStock}</div>
              </div>
              <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                <div className="text-muted-foreground">Omitidos (estado)</div>
                <div className="text-base font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5">{previewStats.skippedUnmappedCondition + previewStats.skippedExcludedCondition}</div>
              </div>
              <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                <div className="text-muted-foreground">Omitidos (EAN / URL)</div>
                <div className="text-base font-bold font-mono text-muted-foreground mt-0.5">{previewStats.skippedEan + previewStats.skippedNoUrl}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <KuantoKustaBackofficeLinksCard />
    </div>
  );
}
