"use client";

// Endtropia Hub — Marketplace Sync Status & Action Card
// Displays real-time OF01/OF02 progress, offer statistics, and error download link

import { UploadCloud, RefreshCw, CheckCircle2, XCircle, Clock, Download, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SyncStatusCardProps } from "./types";

export function SyncStatusCard({
  syncStatus,
  lastSyncAt,
  summary,
  onTriggerSync,
  isSyncing,
  storeId,
  channelKey = "pccomponentes",
  channelLabel = "PcComponentes",
}: SyncStatusCardProps) {
  const isRunning = syncStatus === "running" || isSyncing;

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return "Nunca";
    try {
      const d = new Date(isoString);
      return d.toLocaleString("es-ES", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="rounded-xl border border-border/70 bg-card p-6 space-y-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-base">Publicación & Sincronización</h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">Exportación OF01 a Mirakl MMP</p>
        </div>

        <button
          type="button"
          disabled={isRunning}
          onClick={onTriggerSync}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isRunning ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Sincronizando con {channelLabel}...
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4" />
              Publicar Ofertas Ahora
            </>
          )}
        </button>
      </div>

      {/* Status banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-muted/20 border border-border/60">
        <div className="flex items-center gap-3">
          {syncStatus === "success" && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
          {syncStatus === "failed" && <XCircle className="h-5 w-5 text-red-500" />}
          {syncStatus === "running" && <RefreshCw className="h-5 w-5 text-blue-500 animate-spin" />}
          {syncStatus === "idle" && <Clock className="h-5 w-5 text-muted-foreground" />}

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                {syncStatus === "success" && "Sincronización Completada"}
                {syncStatus === "failed" && "Sincronización con Errores"}
                {syncStatus === "running" && "Procesando en Mirakl MMP..."}
                {syncStatus === "idle" && "En espera de sincronización"}
              </span>
              <Badge
                variant="outline"
                className={`text-[10px] ${
                  syncStatus === "success"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                    : syncStatus === "failed"
                    ? "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"
                    : syncStatus === "running"
                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {syncStatus.toUpperCase()}
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Última ejecución: {formatDate(lastSyncAt)}
              {summary.duration_ms ? ` (${(summary.duration_ms / 1000).toFixed(1)}s)` : ""}
            </p>
          </div>
        </div>

        {summary.import_id && (
          <div className="text-xs font-mono text-muted-foreground bg-muted/50 px-2.5 py-1 rounded">
            Import ID: #{summary.import_id}
          </div>
        )}
      </div>

      {/* Summary Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3 rounded-lg border border-border/70 bg-card">
          <span className="text-[11px] text-muted-foreground font-medium">Ofertas Exportadas</span>
          <div className="text-lg font-bold text-foreground mt-0.5 font-mono">
            {summary.exported_offers ?? 0}
          </div>
        </div>

        <div className="p-3 rounded-lg border border-border/70 bg-card">
          <span className="text-[11px] text-muted-foreground font-medium">Aceptadas en Mirakl</span>
          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 font-mono">
            {summary.lines_in_success ?? "—"}
          </div>
        </div>

        <div className="p-3 rounded-lg border border-border/70 bg-card">
          <span className="text-[11px] text-muted-foreground font-medium">Omitidos (Filtro / Precio)</span>
          <div className="text-lg font-bold text-muted-foreground mt-0.5 font-mono">
            {(summary.skipped_category_filter ?? 0) + (summary.skipped_invalid_price ?? 0)}
          </div>
        </div>

        <div className="p-3 rounded-lg border border-border/70 bg-card">
          <span className="text-[11px] text-muted-foreground font-medium">Sin EAN Válido</span>
          <div className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5 font-mono">
            {summary.skipped_invalid_ean ?? 0}
          </div>
        </div>

        <div className="p-3 rounded-lg border border-border/70 bg-card">
          <span className="text-[11px] text-muted-foreground font-medium">Estado sin mapear</span>
          <div className="text-lg font-bold text-red-600 dark:text-red-400 mt-0.5 font-mono">
            {summary.skipped_unmapped_condition ?? 0}
          </div>
        </div>
      </div>

      {(summary.skipped_variable_parents ?? 0) > 0 && (
        <p className="text-[11px] text-muted-foreground">
          Nota técnica: {summary.skipped_variable_parents} productos padre variables de WooCommerce omitidos (se publican sus variaciones).
        </p>
      )}

      {/* Product-level validation sample (e.g. unmapped conditions / price <= 0) */}
      {summary.error_sample && summary.error_sample.length > 0 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3.5 text-xs space-y-2">
          <div className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Productos omitidos antes del envío (también visibles en Catálogo):</span>
          </div>
          <ul className="space-y-1 max-h-36 overflow-y-auto text-[11px] text-muted-foreground font-mono">
            {summary.error_sample.map((item, idx) => (
              <li key={`${item.sku ?? "row"}-${idx}`}>
                <span className="text-foreground font-semibold">{item.sku || "SKU"}</span>: {item.error}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Error report download if errors exist */}
      {(summary.lines_in_error ?? 0) > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Mirakl reportó {summary.lines_in_error} ofertas con errores o avisos en la importación.
            </span>
          </div>

          <a
            href={`/api/stores/${storeId}/marketplaces/${channelKey}/error-report`}
            download
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Descargar Informe CSV
          </a>
        </div>
      )}
    </div>
  );
}
