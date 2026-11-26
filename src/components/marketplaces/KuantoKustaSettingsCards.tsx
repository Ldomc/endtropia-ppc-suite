"use client";

// Endtropia Hub — KuantoKusta Summary Tab & Publication Feed URL Card
// Extracted to keep KuantoKustaChannelWorkspace modular and strictly <= 300 lines

import { AlertTriangle, ArrowRight, Check, Copy, ExternalLink, Link2, RefreshCw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ChannelTabId } from "@/lib/marketplaces/channelCatalog";
import type { KuantoKustaConfigPublic } from "@/lib/marketplaces/kuantokusta/types";

interface KuantoKustaSummaryTabProps {
  config: KuantoKustaConfigPublic;
  effectiveBasePct: number;
  feedUrl: string;
  copied: boolean;
  detectedCount: number;
  unmappedCount: number;
  orphanCount: number;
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

      <div className="rounded-2xl border border-border/80 bg-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <span className="text-xs font-semibold text-foreground">URL privada del Feed XML</span>
          <p className="text-xs font-mono text-muted-foreground truncate">{feedUrl}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!config.feed_token}
            onClick={onCopyUrl}
            className="min-h-[38px] px-3.5 rounded-xl border border-border/80 bg-background text-xs font-medium hover:bg-muted disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Copiada" : "Copiar URL"}</span>
          </button>
          {config.feed_token && (
            <a
              href={feedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-3.5 rounded-xl border border-border/80 bg-background text-xs font-medium hover:bg-muted inline-flex items-center gap-1.5"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Probar XML</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

interface KuantoKustaFeedUrlCardProps {
  feedUrl: string;
  hasToken: boolean;
  copied: boolean;
  isSaving: boolean;
  idSuffix: string;
  defaultFamily: string;
  stripTitleAfterDash: boolean;
  changedFields: Set<string>;
  onCopy: () => void;
  onRotate: () => void;
  onUpdateExtra: (patch: Partial<KuantoKustaConfigPublic["extra_settings"]>) => void;
}

export function KuantoKustaFeedUrlCard({
  feedUrl,
  hasToken,
  copied,
  isSaving,
  idSuffix,
  defaultFamily,
  stripTitleAfterDash,
  changedFields,
  onCopy,
  onRotate,
  onUpdateExtra,
}: KuantoKustaFeedUrlCardProps) {
  const inputCls = (key: string) =>
    `w-full min-h-[40px] rounded-xl border px-3 text-xs text-foreground focus:outline-none transition-colors ${
      changedFields.has(key)
        ? "border-primary bg-primary/[0.05] ring-1 ring-primary/30"
        : "border-border/80 bg-background focus:border-primary"
    }`;

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Link2 className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground">Feed XML KuantoKusta (URL Privada)</h2>
        <Badge
          variant="outline"
          className="text-[11px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 gap-1"
        >
          <ShieldCheck className="h-3 w-3" /> Protegida (hash32)
        </Badge>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          readOnly
          value={feedUrl}
          className="flex-1 min-h-[42px] rounded-xl border border-border/80 bg-muted/40 px-3 text-xs font-mono text-foreground"
        />
        <button
          type="button"
          disabled={!hasToken}
          onClick={onCopy}
          className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-border/80 bg-background text-xs font-medium hover:bg-muted disabled:opacity-40 transition-colors cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copiada" : "Copiar URL"}</span>
        </button>
        {hasToken && (
          <a
            href={feedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-border/80 bg-background text-xs font-medium hover:bg-muted transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Probar XML</span>
          </a>
        )}
        {hasToken && (
          <button
            type="button"
            disabled={isSaving}
            onClick={onRotate}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-border/80 bg-background text-xs font-medium hover:bg-muted disabled:opacity-40 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Rotar URL</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-border/50 text-xs">
        <label className="space-y-1.5">
          <span className="text-muted-foreground font-medium">Familia raíz por defecto (&lt;family&gt;)</span>
          <input
            type="text"
            value={defaultFamily}
            placeholder="Dispositivos"
            onChange={(e) => onUpdateExtra({ default_family: e.target.value })}
            className={inputCls("default_family")}
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-muted-foreground font-medium">Sufijo opcional en &lt;id&gt; (recomendado: vacío)</span>
          <input
            type="text"
            value={idSuffix}
            placeholder="Vacío (o ej. 001 para migraciones)"
            onChange={(e) => onUpdateExtra({ id_suffix: e.target.value })}
            className={`${inputCls("id_suffix")} font-mono`}
          />
        </label>
      </div>

      <label className="inline-flex items-center gap-2.5 text-xs cursor-pointer text-foreground">
        <input
          type="checkbox"
          checked={stripTitleAfterDash}
          onChange={(e) => onUpdateExtra({ strip_title_after_dash: e.target.checked })}
          className="h-4 w-4 rounded border-border text-primary"
        />
        <span>Cortar todos los títulos tras &quot; - &quot;</span>
      </label>
    </div>
  );
}
