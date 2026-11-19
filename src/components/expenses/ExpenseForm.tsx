"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ChannelExpense } from "@/types/domain";

export const PRESET_CHANNELS = [
  "Idealo",
  "PcComponentes",
  "MediaMarkt",
  "KuantoKusta",
  "Miravia",
  "Google Ads",
  "Meta Ads",
  "TikTok Ads",
];

export interface ExpenseFormProps {
  storeId: string;
  availableChannels?: string[];
  initialExpense?: ChannelExpense | null;
  onClose: () => void;
}

export function ExpenseForm({
  storeId,
  availableChannels = [],
  initialExpense = null,
  onClose,
}: ExpenseFormProps) {
  const router = useRouter();
  const now = new Date();

  const isEdit = Boolean(initialExpense);
  const detectedChannels = availableChannels.filter(
    (c) => !PRESET_CHANNELS.includes(c)
  );

  const [channelName, setChannelName] = useState(
    initialExpense?.channel_name ?? "Idealo"
  );
  const [isCustom, setIsCustom] = useState(
    initialExpense
      ? !PRESET_CHANNELS.includes(initialExpense.channel_name) &&
        !detectedChannels.includes(initialExpense.channel_name)
      : false
  );
  const [periodYear, setPeriodYear] = useState(
    String(initialExpense?.period_year ?? now.getFullYear())
  );
  const [periodMonth, setPeriodMonth] = useState(
    String(initialExpense?.period_month ?? now.getMonth() + 1)
  );
  const [costEur, setCostEur] = useState(
    initialExpense ? String(initialExpense.cost_eur) : ""
  );
  const [invoiceNumber, setInvoiceNumber] = useState(
    initialExpense?.invoice_number ?? ""
  );
  const [notes, setNotes] = useState(initialExpense?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_id: storeId,
          channel_name: channelName.trim(),
          period_year: Number(periodYear),
          period_month: Number(periodMonth),
          cost_eur: Number(costEur),
          invoice_number: invoiceNumber ? invoiceNumber.trim() : null,
          notes: notes ? notes.trim() : null,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "No se pudo guardar el gasto.");
        return;
      }
      onClose();
      router.refresh();
    } catch {
      setError("Error de red al guardar el gasto.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div>
        <label
          htmlFor="exp-channel-select"
          className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Canal / Marketplace
        </label>
        <select
          id="exp-channel-select"
          value={isCustom ? "__custom__" : channelName}
          onChange={(e) => {
            if (e.target.value === "__custom__") {
              setIsCustom(true);
              setChannelName("");
            } else {
              setIsCustom(false);
              setChannelName(e.target.value);
            }
          }}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring font-medium"
        >
          <optgroup label="Marketplaces y Campañas">
            {PRESET_CHANNELS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </optgroup>
          {detectedChannels.length > 0 ? (
            <optgroup label="Canales detectados en tienda">
              {detectedChannels.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
          ) : null}
          <option value="__custom__">+ Otro canal (escribir personalizado)...</option>
        </select>

        {isCustom ? (
          <Input
            id="exp-channel-custom"
            type="text"
            placeholder="Escribe el nombre del canal..."
            value={channelName}
            onChange={(e) => setChannelName(e.target.value)}
            required
            autoFocus
            className="text-xs mt-2"
          />
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="exp-month"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Mes (1-12)
          </label>
          <Input
            id="exp-month"
            type="number"
            min={1}
            max={12}
            value={periodMonth}
            onChange={(e) => setPeriodMonth(e.target.value)}
            required
            className="text-xs font-mono"
          />
        </div>
        <div>
          <label
            htmlFor="exp-year"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Año
          </label>
          <Input
            id="exp-year"
            type="number"
            min={2020}
            max={2050}
            value={periodYear}
            onChange={(e) => setPeriodYear(e.target.value)}
            required
            className="text-xs font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="exp-cost"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Importe neto (€)
          </label>
          <Input
            id="exp-cost"
            type="number"
            step="0.01"
            min={0}
            value={costEur}
            onChange={(e) => setCostEur(e.target.value)}
            required
            placeholder="450.00"
            className="text-xs font-mono"
          />
        </div>
        <div>
          <label
            htmlFor="exp-invoice"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Nº Factura (opcional)
          </label>
          <Input
            id="exp-invoice"
            type="text"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            placeholder="INV-2026-11"
            className="text-xs font-mono"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="exp-notes"
          className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Notas (opcional)
        </label>
        <Input
          id="exp-notes"
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ej. CPC mensual Idealo"
          className="text-xs"
        />
      </div>

      {error ? (
        <p role="alert" className="text-xs text-rose-500 font-medium">
          {error}
        </p>
      ) : null}

      <div className="flex justify-end gap-2 pt-3 border-t border-border/80">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
        >
          Cancelar
        </Button>
        <Button type="submit" size="sm" disabled={saving}>
          {saving
            ? "Guardando..."
            : isEdit
            ? "Actualizar gasto"
            : "Guardar gasto"}
        </Button>
      </div>
    </form>
  );
}
