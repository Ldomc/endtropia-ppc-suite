"use client";

// Endtropia Hub — Shared UI Cards for Catalog & AI Commerce Feeds (Google Shopping, Meta, OpenAI)

import { useState } from "react";
import { AlertTriangle, Check, Copy, ExternalLink, Plus, RefreshCw, Trash2 } from "lucide-react";
import type {
  CatalogConditionValue,
  CatalogFeedChannelDefinition,
  CatalogFeedConfigPublic,
  CatalogFeedStats,
} from "@/lib/marketplaces/catalogFeeds/types";

interface FeedUrlCardProps {
  def: CatalogFeedChannelDefinition;
  storeSlug: string;
  config: CatalogFeedConfigPublic;
  disabled?: boolean;
  onRegenerateToken: () => void;
}

const EXTERNAL_PORTAL_BY_CHANNEL: Record<
  CatalogFeedChannelDefinition["key"],
  { label: string; href: string; cls: string }
> = {
  google_shopping: {
    label: "Google Merchant Center",
    href: "https://merchants.google.com/",
    cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20",
  },
  meta_catalog: {
    label: "Meta Commerce Manager",
    href: "https://business.facebook.com/commerce/",
    cls: "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20",
  },
  openai_feed: {
    label: "ChatGPT Business Hub",
    href: "https://chatgpt.com/business-hub/",
    cls: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/20",
  },
};

export function CatalogFeedUrlCard({ def, storeSlug, config, disabled, onRegenerateToken }: FeedUrlCardProps) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const relativeUrl = config.feed_token ? `/api/feeds/catalog/${def.key}/${storeSlug}_${config.feed_token}.${def.ext}` : "";
  const fullUrl = relativeUrl ? `${origin}${relativeUrl}` : "";
  const portal = EXTERNAL_PORTAL_BY_CHANNEL[def.key];

  const handleCopy = async () => {
    if (!fullUrl) return;
    await navigator.clipboard.writeText(fullUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">URL privada del feed ({def.formatLabel})</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={portal.href}
            target="_blank"
            rel="noreferrer"
            className={`min-h-[36px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 ${portal.cls}`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{portal.label}</span>
          </a>
          {fullUrl && (
            <>
              <button type="button" onClick={handleCopy} className="min-h-[36px] px-3 rounded-xl border border-border/80 bg-background hover:bg-muted/60 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copiada" : "Copiar URL"}</span>
              </button>
              <a href={fullUrl} target="_blank" rel="noreferrer" className="min-h-[36px] px-3 rounded-xl border border-border/80 bg-background hover:bg-muted/60 text-xs font-medium inline-flex items-center gap-1.5">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Abrir</span>
              </a>
              <button type="button" disabled={disabled} onClick={onRegenerateToken} className="min-h-[36px] px-3 rounded-xl border border-border/80 bg-background hover:bg-muted/60 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Rotar token</span>
              </button>
            </>
          )}
        </div>
      </div>
      <div className="rounded-xl border border-border/60 bg-muted/40 px-3.5 py-2.5 font-mono text-xs text-foreground break-all">
        {fullUrl || "Token solo visible para administradores/propietarios de la tienda."}
      </div>
    </div>
  );
}

interface ConditionMapperProps {
  channelLabel: string;
  conditionAttribute: string;
  conditionMappings: Record<string, CatalogConditionValue>;
  detectedConditions: string[];
  disabled?: boolean;
  onAttributeChange: (attr: string) => void;
  onMappingsChange: (next: Record<string, CatalogConditionValue>) => void;
}

export function CatalogFeedConditionMapper({
  channelLabel,
  conditionAttribute,
  conditionMappings,
  detectedConditions,
  disabled,
  onAttributeChange,
  onMappingsChange,
}: ConditionMapperProps) {
  const [newTerm, setNewTerm] = useState("");
  const [newVal, setNewVal] = useState<CatalogConditionValue>("refurbished");

  const terms = Array.from(new Set([...detectedConditions, ...Object.keys(conditionMappings)])).sort((a, b) =>
    a.localeCompare(b, "es")
  );
  const unmappedCount = detectedConditions.filter((t) => {
    const lower = t.trim().toLowerCase();
    return !Object.keys(conditionMappings).some((k) => k.trim().toLowerCase() === lower);
  }).length;

  const setTermMapping = (term: string, val: CatalogConditionValue | "") => {
    const next = { ...conditionMappings };
    if (!val) delete next[term];
    else next[term] = val;
    onMappingsChange(next);
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Mapeo estricto de estado ({channelLabel})</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Cualquier producto sin mapeo explícito se omite del feed (nunca cae por defecto a <code>new</code>).
          </p>
        </div>
        <label className="text-xs flex items-center gap-2">
          <span className="text-muted-foreground">Atributo Woo:</span>
          <input type="text" disabled={disabled} value={conditionAttribute} onChange={(e) => onAttributeChange(e.target.value)} className="w-32 min-h-[34px] rounded-lg border border-border/80 bg-background px-2.5 font-mono text-xs" />
        </label>
      </div>

      {unmappedCount > 0 && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span><strong>{unmappedCount}</strong> valores con stock en tienda aún no están mapeados y se omitirán.</span>
        </div>
      )}

      <div className="divide-y divide-border/50 rounded-xl border border-border/70">
        {terms.length === 0 ? (
          <p className="p-4 text-xs text-muted-foreground">No se detectaron valores en <code>{conditionAttribute}</code> con stock &gt; 0.</p>
        ) : (
          terms.map((term) => {
            const current = Object.entries(conditionMappings).find(([k]) => k.trim().toLowerCase() === term.trim().toLowerCase())?.[1] ?? "";
            return (
              <div key={term} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                <span className="font-medium text-foreground">{term}</span>
                <div className="flex items-center gap-2">
                  <select disabled={disabled} value={current} onChange={(e) => setTermMapping(term, e.target.value as CatalogConditionValue | "")} className="min-h-[34px] rounded-lg border border-border/80 bg-background px-2.5 text-xs">
                    <option value="">— Omitir del feed —</option>
                    <option value="new">new (Nuevo)</option>
                    <option value="refurbished">refurbished (Reacondicionado)</option>
                    <option value="used">used (Segunda mano)</option>
                  </select>
                  {current && (
                    <button type="button" disabled={disabled} onClick={() => setTermMapping(term, "")} title="Eliminar regla" className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 cursor-pointer">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2">
        <input type="text" placeholder="Añadir valor manual (ej. Grado A)..." disabled={disabled} value={newTerm} onChange={(e) => setNewTerm(e.target.value)} className="flex-1 min-w-[200px] min-h-[36px] rounded-xl border border-border/80 bg-background px-3 text-xs" />
        <select disabled={disabled} value={newVal} onChange={(e) => setNewVal(e.target.value as CatalogConditionValue)} className="min-h-[36px] rounded-xl border border-border/80 bg-background px-2.5 text-xs">
          <option value="new">new</option>
          <option value="refurbished">refurbished</option>
          <option value="used">used</option>
        </select>
        <button type="button" disabled={disabled || !newTerm.trim()} onClick={() => { setTermMapping(newTerm.trim(), newVal); setNewTerm(""); }} className="min-h-[36px] px-3 rounded-xl bg-primary/10 text-primary border border-primary/30 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50">
          <Plus className="h-3.5 w-3.5" />
          <span>Añadir</span>
        </button>
      </div>
    </div>
  );
}

export function CatalogFeedDiagnosticCard({
  stats,
  onGoToMapping,
}: {
  stats: CatalogFeedStats | null;
  onGoToMapping: () => void;
}) {
  if (!stats) return null;
  return (
    <div className="space-y-3">
      {stats.exported === 0 && stats.skippedUnmappedCondition > 0 && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            El feed está vacío porque <strong>{stats.skippedUnmappedCondition}</strong> productos con stock tienen un estado sin mapear.
          </span>
          <button type="button" onClick={onGoToMapping} className="font-semibold underline cursor-pointer">
            Ir a Mapeo de estados →
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="rounded-xl border border-border/70 bg-card p-3.5">
          <div className="text-muted-foreground">Exportados en feed</div>
          <div className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">{stats.exported}</div>
        </div>
        <div className="rounded-xl border border-border/70 bg-card p-3.5">
          <div className="text-muted-foreground">Omitidos (sin stock)</div>
          <div className="text-base font-bold font-mono text-foreground mt-0.5">{stats.skippedOutOfStock}</div>
        </div>
        <div className="rounded-xl border border-border/70 bg-card p-3.5">
          <div className="text-muted-foreground">Omitidos (estado)</div>
          <div className="text-base font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5">{stats.skippedUnmappedCondition}</div>
        </div>
        <div className="rounded-xl border border-border/70 bg-card p-3.5">
          <div className="text-muted-foreground">Omitidos (EAN / URL)</div>
          <div className="text-base font-bold font-mono text-muted-foreground mt-0.5">{stats.skippedEan + stats.skippedNoUrl}</div>
        </div>
      </div>
    </div>
  );
}
