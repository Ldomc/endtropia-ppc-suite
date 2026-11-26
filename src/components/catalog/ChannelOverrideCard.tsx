"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, RotateCcw, Save } from "lucide-react";
import type { ChannelCatalogEntry } from "@/lib/marketplaces/channelCatalog";
import {
  DEFAULT_OVERRIDE_VALUES,
  channelSupportsCustomTitle,
  computeEffectiveChannelStock,
  isDefaultOverride,
  productOverrideInputSchema,
  type ChannelOverrideMeta,
  type ProductOverrideRecord,
  type ProductOverrideValues,
  type PublishStatus,
} from "@/lib/marketplaces/productOverrides";
import type { Product } from "@/types/catalog";

interface DraftState {
  custom_title: string;
  custom_price: string;
  safety_stock: string;
  publish_status: PublishStatus;
}

const PUBLISH_OPTIONS: Array<{ value: PublishStatus; label: string; activeCls: string }> = [
  { value: "published", label: "Publicado", activeCls: "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
  { value: "paused", label: "Pausado", activeCls: "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300" },
  { value: "excluded", label: "Excluido", activeCls: "border-destructive/50 bg-destructive/10 text-destructive" },
];

const recordToDraft = (rec?: ProductOverrideRecord | null): DraftState => ({
  custom_title: rec?.custom_title ?? "",
  custom_price: rec?.custom_price != null ? rec.custom_price.toFixed(2) : "",
  safety_stock: String(rec?.safety_stock ?? 0),
  publish_status: rec?.publish_status ?? "published",
});

export interface ChannelOverrideCardProps {
  storeId: string;
  product: Product;
  channel: ChannelCatalogEntry;
  meta: ChannelOverrideMeta | undefined;
  savedRecord: ProductOverrideRecord | null;
  activeReservations: number;
  canEdit: boolean;
  onSaved: (next: ProductOverrideRecord | null) => void;
}

export function ChannelOverrideCard({
  storeId,
  product,
  channel,
  meta,
  savedRecord,
  activeReservations,
  canEdit,
  onSaved,
}: ChannelOverrideCardProps) {
  const baseId = useId();
  const supportsTitle = channelSupportsCustomTitle(channel.family);
  const [draft, setDraft] = useState<DraftState>(() => recordToDraft(savedRecord));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setDraft(recordToDraft(savedRecord));
  }, [savedRecord]);

  const savedDraft = recordToDraft(savedRecord);
  const dirty =
    draft.publish_status !== savedDraft.publish_status ||
    draft.custom_price.trim() !== savedDraft.custom_price ||
    draft.safety_stock.trim() !== savedDraft.safety_stock ||
    (supportsTitle && draft.custom_title.trim() !== savedDraft.custom_title);

  const hasSavedOverride = savedRecord !== null && !isDefaultOverride(savedRecord);
  const netStock = computeEffectiveChannelStock(
    product.stock_quantity,
    activeReservations,
    Math.max(0, Math.trunc(Number(draft.safety_stock) || 0)),
    draft.publish_status
  );

  const channelStatus = !meta?.module_enabled
    ? { label: "Módulo inactivo", cls: "bg-muted text-muted-foreground" }
    : !meta.config_enabled
    ? { label: "Canal pausado", cls: "bg-amber-500/10 text-amber-700 dark:text-amber-300" }
    : { label: "Activo", cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" };

  async function persistOverride(payload: ProductOverrideValues, successMsg: string) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/products/${product.id}/overrides`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel_key: channel.key, ...payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "No se pudo guardar el override.");
      onSaved(data.override ?? null);
      setFeedback({ ok: true, text: successMsg });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : "Error al guardar." });
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canEdit || saving) return;
    const parsed = productOverrideInputSchema.safeParse({ channel_key: channel.key, ...draft });
    if (!parsed.success) {
      setFeedback({ ok: false, text: parsed.error.issues[0]?.message || "Datos inválidos." });
      return;
    }
    const msg = isDefaultOverride(parsed.data) ? "Restablecido al PIM." : "Override guardado.";
    void persistOverride(parsed.data, msg);
  }

  function handleReset() {
    if (!canEdit || saving) return;
    if (hasSavedOverride) void persistOverride(DEFAULT_OVERRIDE_VALUES, "Restablecido al PIM.");
    else {
      setDraft(recordToDraft(null));
      setFeedback(null);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={`${baseId}-heading`}
      className={`rounded-lg border p-3 transition-colors ${
        dirty ? "border-indigo-500/50 bg-indigo-500/[0.03]" : "border-border/80 bg-card"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border/60">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${channel.accentClass}`}>
            {channel.shortCode}
          </span>
          <div className="min-w-0">
            <h4 id={`${baseId}-heading`} className="text-xs font-semibold text-foreground truncate">
              {channel.name}
            </h4>
            <p className="text-[10px] text-muted-foreground">{channel.familyLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${channelStatus.cls}`}>
            {channelStatus.label}
          </span>
          <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${hasSavedOverride ? "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300" : "bg-muted/70 text-muted-foreground"}`}>
            {hasSavedOverride ? "Personalizado" : "Heredado PIM"}
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
        <fieldset className="sm:col-span-5" disabled={!canEdit || saving}>
          <legend className="mb-1 text-[11px] font-medium text-muted-foreground">Estado de publicación</legend>
          <div className="grid grid-cols-3 gap-1">
            {PUBLISH_OPTIONS.map((opt) => {
              const checked = draft.publish_status === opt.value;
              const optId = `${baseId}-st-${opt.value}`;
              return (
                <label
                  key={opt.value}
                  htmlFor={optId}
                  className={`flex cursor-pointer items-center justify-center rounded-md border px-2 py-1.5 text-[11px] font-medium transition-colors focus-within:ring-2 focus-within:ring-primary/60 ${
                    checked ? opt.activeCls : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <input
                    id={optId}
                    type="radio"
                    name={`${baseId}-status`}
                    value={opt.value}
                    checked={checked}
                    onChange={() => { setDraft((d) => ({ ...d, publish_status: opt.value })); setFeedback(null); }}
                    className="sr-only"
                  />
                  {opt.label}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="sm:col-span-4">
          <label htmlFor={`${baseId}-price`} className="mb-1 block text-[11px] font-medium text-muted-foreground">
            Precio fijo (€)
          </label>
          <input
            id={`${baseId}-price`}
            type="text"
            inputMode="decimal"
            value={draft.custom_price}
            disabled={!canEdit || saving}
            placeholder="Auto (regla canal)"
            aria-describedby={`${baseId}-price-help`}
            onChange={(e) => { setDraft((d) => ({ ...d, custom_price: e.target.value })); setFeedback(null); }}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground placeholder:font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60"
          />
          <p id={`${baseId}-price-help`} className="mt-0.5 text-[10px] text-muted-foreground">
            Vacío = comisión automática del canal
          </p>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor={`${baseId}-safety`} className="mb-1 block text-[11px] font-medium text-muted-foreground">
            Stock seguridad
          </label>
          <input
            id={`${baseId}-safety`}
            type="number"
            inputMode="numeric"
            min={0}
            max={99999}
            step={1}
            value={draft.safety_stock}
            disabled={!canEdit || saving}
            aria-describedby={`${baseId}-safety-help`}
            onChange={(e) => { setDraft((d) => ({ ...d, safety_stock: e.target.value })); setFeedback(null); }}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60"
          />
          <p id={`${baseId}-safety-help`} className="mt-0.5 font-mono text-[10px] text-muted-foreground">
            Stock neto: <strong className="text-foreground">{netStock} uds</strong>
          </p>
        </div>

        {supportsTitle && (
          <div className="sm:col-span-12">
            <label htmlFor={`${baseId}-title`} className="mb-1 block text-[11px] font-medium text-muted-foreground">
              Título personalizado para {channel.name} (opcional)
            </label>
            <input
              id={`${baseId}-title`}
              type="text"
              maxLength={250}
              value={draft.custom_title}
              disabled={!canEdit || saving}
              placeholder={product.title}
              onChange={(e) => { setDraft((d) => ({ ...d, custom_title: e.target.value })); setFeedback(null); }}
              className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60"
            />
          </div>
        )}
      </div>

      {savedRecord?.last_sync_error && (
        <div className="mt-2.5 flex items-center gap-1.5 rounded border border-destructive/30 bg-destructive/10 px-2 py-1 text-[11px] text-destructive">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{savedRecord.last_sync_error}</span>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/50">
        <div role="status" aria-live="polite" className="text-[11px]">
          {feedback ? (
            <span className={feedback.ok ? "inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400" : "inline-flex items-center gap-1 text-destructive"}>
              {feedback.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
              {feedback.text}
            </span>
          ) : !canEdit ? (
            <span className="text-muted-foreground">Solo lectura (rol viewer)</span>
          ) : dirty ? (
            <span className="text-indigo-600 dark:text-indigo-400 font-medium">Cambios sin guardar</span>
          ) : null}
        </div>

        {canEdit && (
          <div className="flex items-center gap-1.5">
            {(hasSavedOverride || dirty) && (
              <button
                type="button"
                onClick={handleReset}
                disabled={saving}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground disabled:opacity-50"
              >
                <RotateCcw className="h-3 w-3" /> Restablecer
              </button>
            )}
            <button
              type="submit"
              disabled={saving || !dirty}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-40"
            >
              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
              Guardar
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
