"use client";

// Endtropia Hub — Idealo Publication Feed Card & Rules Form + Summary Sidebar
// Extracted to keep IdealoChannelWorkspace modular and strictly <= 300 lines

import { Check, Copy, ExternalLink, Link2, RefreshCw, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { IdealoConfigPublic } from "@/lib/marketplaces/idealo/types";

interface IdealoFeedUrlCardProps {
  feedUrl: string;
  hasToken: boolean;
  copied: boolean;
  isSaving: boolean;
  useClickTracker: boolean;
  stripTitleAfterDash: boolean;
  onCopy: () => void;
  onRotate: () => void;
  onUpdateExtra: (patch: Partial<IdealoConfigPublic["extra_settings"]>) => void;
}

export function IdealoFeedUrlCard({
  feedUrl,
  hasToken,
  copied,
  isSaving,
  useClickTracker,
  stripTitleAfterDash,
  onCopy,
  onRotate,
  onUpdateExtra,
}: IdealoFeedUrlCardProps) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Link2 className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground">Feed XML Idealo (URL Privada)</h2>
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

      <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-border/50 text-xs">
        <label className="inline-flex items-center gap-2.5 cursor-pointer text-foreground">
          <input
            type="checkbox"
            checked={useClickTracker}
            onChange={(e) => onUpdateExtra({ use_click_tracker: e.target.checked })}
            className="h-4 w-4 rounded border-border text-primary"
          />
          <span>Usar Click Tracker (/c/idealo/...)</span>
        </label>
        <label className="inline-flex items-center gap-2.5 cursor-pointer text-foreground">
          <input
            type="checkbox"
            checked={stripTitleAfterDash}
            onChange={(e) => onUpdateExtra({ strip_title_after_dash: e.target.checked })}
            className="h-4 w-4 rounded border-border text-primary"
          />
          <span>Cortar todos los títulos tras &quot; - &quot;</span>
        </label>
      </div>
    </div>
  );
}

interface IdealoRulesTabProps {
  config: IdealoConfigPublic;
  changedFields: Set<string>;
  onUpdateConfig: (patch: Partial<IdealoConfigPublic>) => void;
  onUpdateExtra: (patch: Partial<IdealoConfigPublic["extra_settings"]>) => void;
}

export function IdealoRulesTab({
  config,
  changedFields,
  onUpdateConfig,
  onUpdateExtra,
}: IdealoRulesTabProps) {
  const extra = config.extra_settings;
  const fieldCls = (key: string) =>
    `w-full min-h-[42px] rounded-xl border px-3 text-xs text-foreground focus:outline-none transition-colors ${
      changedFields.has(key)
        ? "border-primary bg-primary/[0.05] ring-1 ring-primary/30"
        : "border-border/80 bg-background focus:border-primary"
    }`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
      <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-5 shadow-sm">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Reglas CPC, envío y stock</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configuración comercial independiente para el feed XML de Idealo. Los cambios se aplican al guardar.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1.5">
            <span className="text-muted-foreground font-medium">Coste por clic — CPC (€)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              max="50"
              value={extra.cpc_eur}
              onChange={(e) => onUpdateExtra({ cpc_eur: Number(e.target.value) })}
              className={`${fieldCls("cpc_eur")} font-mono`}
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-muted-foreground font-medium">Envío estándar (€)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={extra.shipping_cost_eur}
              onChange={(e) => onUpdateExtra({ shipping_cost_eur: Number(e.target.value) })}
              className={`${fieldCls("shipping_cost_eur")} font-mono`}
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-muted-foreground font-medium">Envío gratis desde (€)</span>
            <input
              type="number"
              step="1"
              min="0"
              value={extra.free_shipping_threshold_eur}
              onChange={(e) => onUpdateExtra({ free_shipping_threshold_eur: Number(e.target.value) })}
              className={`${fieldCls("free_shipping_threshold_eur")} font-mono`}
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-muted-foreground font-medium">Plazo de entrega</span>
            <input
              type="text"
              value={extra.delivery_time}
              onChange={(e) => onUpdateExtra({ delivery_time: e.target.value })}
              className={fieldCls("delivery_time")}
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-muted-foreground font-medium">Stock mínimo para publicar</span>
            <input
              type="number"
              min="1"
              value={config.min_stock_threshold}
              onChange={(e) =>
                onUpdateConfig({ min_stock_threshold: Math.max(1, Number(e.target.value) || 1) })
              }
              className={`${fieldCls("min_stock_threshold")} font-mono`}
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-muted-foreground font-medium">UTM Campaign</span>
            <input
              type="text"
              value={extra.utm_campaign}
              onChange={(e) => onUpdateExtra({ utm_campaign: e.target.value })}
              className={fieldCls("utm_campaign")}
            />
          </label>
        </div>

        <label className="flex items-center gap-2.5 pt-2 border-t border-border/50 text-xs font-medium text-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={config.require_valid_ean}
            onChange={(e) => onUpdateConfig({ require_valid_ean: e.target.checked })}
            className="h-4 w-4 rounded border-border text-primary"
          />
          <span>Exigir EAN válido (8/12/13/14 dígitos)</span>
        </label>
      </div>

      {/* Right Summary Sidebar (100% client-side, zero extra queries) */}
      <aside className="rounded-2xl border border-primary/25 bg-primary/[0.04] dark:bg-primary/[0.08] p-5 space-y-4 lg:sticky lg:top-6">
        <div>
          <div className="flex items-center gap-2 text-primary">
            <SlidersHorizontal className="h-4 w-4" />
            <h3 className="text-sm font-semibold text-foreground">Resumen de reglas</h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Cómo se generarán las ofertas en el feed XML de Idealo.
          </p>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tarifa CPC</span>
            <strong className="font-mono text-primary">
              {extra.cpc_eur.toFixed(2).replace(".", ",")} €/clic
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Envío estándar</span>
            <strong className="font-mono text-foreground">
              {extra.shipping_cost_eur.toFixed(2).replace(".", ",")} €
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Envío gratis</span>
            <strong className="font-mono text-foreground">
              {extra.free_shipping_threshold_eur > 0
                ? `≥ ${extra.free_shipping_threshold_eur} €`
                : "No aplica"}
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Stock mínimo</span>
            <strong className="text-foreground">{config.min_stock_threshold} uds.</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">EAN estricto</span>
            <strong className="text-foreground">{config.require_valid_ean ? "Sí" : "Opcional"}</strong>
          </div>
        </div>

        <div className="border-t border-primary/15 pt-3 space-y-1">
          <span className="text-[11px] font-medium text-muted-foreground">Parámetros UTM aplicados</span>
          <code className="block rounded-lg bg-card/80 border border-border/60 px-2.5 py-2 text-[10px] font-mono text-foreground break-all">
            ?utm_source={extra.utm_source}&amp;utm_medium={extra.utm_medium}&amp;utm_campaign={extra.utm_campaign}
          </code>
        </div>
      </aside>
    </div>
  );
}
