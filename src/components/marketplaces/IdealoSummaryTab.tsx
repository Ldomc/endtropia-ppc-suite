"use client";

// Endtropia Hub — Idealo Summary Tab (Alerts, Quick Metrics, Feed Access & Forensic Audit Shortcut)

import { AlertTriangle, ArrowRight, BarChart3, Check, Copy, ExternalLink } from "lucide-react";
import type { ChannelTabId } from "@/lib/marketplaces/channelCatalog";
import type { IdealoConfigPublic } from "@/lib/marketplaces/idealo/types";

interface IdealoSummaryTabProps {
  config: IdealoConfigPublic;
  feedUrl: string;
  copied: boolean;
  detectedCount: number;
  unmappedCount: number;
  orphanCount: number;
  onCopyUrl: () => void;
  onNavigateTab: (tab: ChannelTabId) => void;
}

export function IdealoSummaryTab({
  config,
  feedUrl,
  copied,
  detectedCount,
  unmappedCount,
  orphanCount,
  onCopyUrl,
  onNavigateTab,
}: IdealoSummaryTabProps) {
  const extra = config.extra_settings;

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
          <span className="text-xs text-muted-foreground">Tarifa CPC configurada</span>
          <div className="text-2xl font-bold font-mono text-foreground">
            {extra.cpc_eur.toFixed(2).replace(".", ",")} €
          </div>
          <p className="text-[11px] text-muted-foreground">
            Envío {extra.shipping_cost_eur.toFixed(2).replace(".", ",")} € · gratis ≥ {extra.free_shipping_threshold_eur} €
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

        <div className="rounded-2xl border border-border/80 bg-card p-5 flex flex-col justify-between gap-2">
          <div>
            <span className="text-xs text-muted-foreground">Auditoría Forense CPC</span>
            <p className="text-xs text-foreground font-medium mt-1">
              Clics facturables, ROAS, sangradores y fuga Stock 0
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("rendimiento")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer self-start"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Abrir auditoría completa</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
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
