"use client";

// Endtropia Hub — BackMarket UI Cards (Sync Status/Tasks + Connection/EU Markets)

import { AlertTriangle, CheckCircle2, Clock, Globe2, KeyRound, RefreshCw, ShieldCheck, UploadCloud, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  BACKMARKET_MARKETS,
  type BackMarketCode,
  type BackMarketConfigPublic,
  type BackMarketSyncSummary,
} from "@/lib/marketplaces/backmarket/types";

export function BackMarketSyncCard({
  syncStatus,
  lastSyncAt,
  summary,
  onTriggerSync,
  isSyncing,
  disabled,
}: {
  syncStatus: "idle" | "running" | "success" | "failed";
  lastSyncAt: string | null;
  summary: BackMarketSyncSummary;
  onTriggerSync: () => Promise<void>;
  isSyncing: boolean;
  disabled?: boolean;
}) {
  const isRunning = syncStatus === "running" || isSyncing;
  const tasks = Object.entries(summary.market_tasks ?? {});

  return (
    <div className="rounded-xl border border-border/70 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-base">Publicación Multi-Mercado BackMarket</h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Genera CSV de 20 columnas con enums localizados y lo sube vía POST /ws/listings por cada mercado UE activo.
          </p>
        </div>

        <button
          type="button"
          disabled={isRunning || disabled}
          onClick={onTriggerSync}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isRunning ? <RefreshCw className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
          <span>{isRunning ? "Publicando en BackMarket..." : "Publicar en BackMarket Ahora"}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-muted/20 border border-border/60">
        <div className="flex items-center gap-3">
          {syncStatus === "success" && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
          {syncStatus === "failed" && <XCircle className="h-5 w-5 text-red-500" />}
          {syncStatus === "running" && <RefreshCw className="h-5 w-5 text-blue-500 animate-spin" />}
          {syncStatus === "idle" && <Clock className="h-5 w-5 text-muted-foreground" />}
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                {syncStatus === "success"
                  ? "Sincronización Completada"
                  : syncStatus === "failed"
                  ? "Sincronización con Errores"
                  : syncStatus === "running"
                  ? "Procesando tareas en /ws/tasks..."
                  : "En espera de sincronización"}
              </span>
              <Badge variant="outline" className="text-[10px]">
                {syncStatus.toUpperCase()}
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Última ejecución: {lastSyncAt ? new Date(lastSyncAt).toLocaleString("es-ES") : "Nunca"}
              {summary.duration_ms ? ` (${(summary.duration_ms / 1000).toFixed(1)}s)` : ""}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-lg border border-border/70 bg-card">
          <span className="text-[11px] text-muted-foreground font-medium">Ofertas Exportadas</span>
          <div className="text-lg font-bold text-foreground mt-0.5 font-mono">{summary.exported_offers ?? 0}</div>
        </div>
        <div className="p-3 rounded-lg border border-border/70 bg-card">
          <span className="text-[11px] text-muted-foreground font-medium">Sin EAN Válido</span>
          <div className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5 font-mono">{summary.skipped_invalid_ean ?? 0}</div>
        </div>
        <div className="p-3 rounded-lg border border-border/70 bg-card">
          <span className="text-[11px] text-muted-foreground font-medium">Sin Categoría BM</span>
          <div className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5 font-mono">{summary.skipped_unmapped_category ?? 0}</div>
        </div>
        <div className="p-3 rounded-lg border border-border/70 bg-card">
          <span className="text-[11px] text-muted-foreground font-medium">Estado sin mapear</span>
          <div className="text-lg font-bold text-red-600 dark:text-red-400 mt-0.5 font-mono">{summary.skipped_unmapped_condition ?? 0}</div>
        </div>
      </div>

      {tasks.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tareas por mercado UE</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {tasks.map(([market, task]) => (
              <div key={market} className="rounded-lg border border-border/60 bg-muted/20 px-3 py-2 text-xs">
                <div className="flex items-center justify-between gap-1 font-mono font-semibold">
                  <span>{market}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-background border border-border/70">{task.status}</span>
                </div>
                <div className="text-[10px] text-muted-foreground truncate mt-1">
                  {task.error ? task.error : `Task: ${task.task_id || "—"} (${task.rows} filas)`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {summary.error_sample && summary.error_sample.length > 0 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3.5 text-xs space-y-2">
          <div className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Muestra de productos omitidos:</span>
          </div>
          <ul className="space-y-1 max-h-36 overflow-y-auto text-[11px] text-muted-foreground font-mono">
            {summary.error_sample.map((item, idx) => (
              <li key={`${item.sku}-${idx}`}>
                <span className="text-foreground font-semibold">{item.sku}</span>: {item.error}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function BackMarketConnectionCard({
  config,
  pendingApiKey,
  onPendingApiKeyChange,
  onChange,
  changedFields,
  disabled,
}: {
  config: BackMarketConfigPublic;
  pendingApiKey: string;
  onPendingApiKeyChange: (val: string) => void;
  onChange: (patch: Partial<BackMarketConfigPublic>) => void;
  changedFields?: Set<string>;
  disabled?: boolean;
}) {
  const extra = config.extra_settings;
  const toggleMarket = (code: BackMarketCode) => {
    const exists = extra.markets.includes(code);
    if (exists && extra.markets.length === 1) return;
    const next = exists ? extra.markets.filter((m) => m !== code) : [...extra.markets, code];
    onChange({ extra_settings: { ...extra, markets: next } });
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-5 shadow-sm">
      <div className="border-b border-border/60 pb-4">
        <div className="flex items-center gap-2">
          <Globe2 className="h-4 w-4 text-primary" />
          <h3 className="font-semibold text-foreground text-base">Credenciales API & Mercados UE</h3>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          Token Basic aislado por tienda en bóveda de servidor + cabecera User-Agent exigida por BackMarket.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <KeyRound className="h-3.5 w-3.5" /> Token Basic BackMarket
          </label>
          <input
            type="password"
            disabled={disabled}
            value={pendingApiKey}
            onChange={(e) => onPendingApiKeyChange(e.target.value)}
            placeholder={config.has_api_key ? `••••••••${config.api_key_last4 ?? ""} (configurado)` : "Pega token Base64 (con o sin Basic)"}
            className={`w-full min-h-[40px] rounded-xl border px-3 py-2 text-xs font-mono ${
              changedFields?.has("api_key") ? "border-primary bg-primary/[0.04]" : "border-border/70 bg-background"
            }`}
          />
          {config.has_api_key && (
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" /> Clave cifrada activa (últimos 4: {config.api_key_last4})
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">User-Agent BackMarket</label>
          <input
            type="text"
            disabled={disabled}
            value={extra.user_agent}
            onChange={(e) => onChange({ extra_settings: { ...extra, user_agent: e.target.value } })}
            placeholder="BM-MiTienda;ops@mitienda.com"
            className="w-full min-h-[40px] rounded-xl border border-border/70 bg-background px-3 py-2 text-xs font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Tipo cambio SEK (solo sv-se)</label>
          <input
            type="number"
            step="0.01"
            min="1"
            disabled={disabled}
            value={extra.sek_exchange_rate}
            onChange={(e) => onChange({ extra_settings: { ...extra, sek_exchange_rate: Number(e.target.value) || 10.9 } })}
            className="w-full min-h-[40px] rounded-xl border border-border/70 bg-background px-3 py-2 text-xs font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Peso por defecto (gramos)</label>
          <input
            type="number"
            min="0"
            disabled={disabled}
            value={extra.default_weight_g}
            onChange={(e) => onChange({ extra_settings: { ...extra, default_weight_g: Math.max(0, Number(e.target.value) || 0) } })}
            className="w-full min-h-[40px] rounded-xl border border-border/70 bg-background px-3 py-2 text-xs font-mono"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
          Mercados UE activos ({extra.markets.length} seleccionados)
        </label>
        <div className="flex flex-wrap gap-2">
          {BACKMARKET_MARKETS.map((m) => {
            const active = extra.markets.includes(m.code);
            return (
              <button
                key={m.code}
                type="button"
                disabled={disabled}
                onClick={() => toggleMarket(m.code)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-primary/10 border-primary text-primary font-semibold"
                    : "bg-background border-border/70 text-muted-foreground hover:text-foreground"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
