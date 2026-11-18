"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ExpenseDialogProps {
  storeId: string;
  storeName: string;
}

const PRESET_CHANNELS = [
  "Idealo",
  "PcComponentes",
  "MediaMarkt",
  "KuantoKusta",
  "Miravia",
  "Meta Ads",
  "TikTok Ads",
];

export function ExpenseDialog({ storeId, storeName }: ExpenseDialogProps) {
  const router = useRouter();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const now = new Date();

  const [channelName, setChannelName] = useState("Idealo");
  const [periodYear, setPeriodYear] = useState(String(now.getFullYear()));
  const [periodMonth, setPeriodMonth] = useState(String(now.getMonth() + 1));
  const [costEur, setCostEur] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // modern-web-guidance (dialog): pointer-bounds light-dismiss fallback when closedby is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  function openModal() {
    setError(null);
    dialogRef.current?.showModal();
  }

  function closeModal() {
    dialogRef.current?.close();
  }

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
          channel_name: channelName,
          period_year: Number(periodYear),
          period_month: Number(periodMonth),
          cost_eur: Number(costEur),
          invoice_number: invoiceNumber || null,
          notes: notes || null,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "No se pudo guardar el gasto.");
        return;
      }
      setCostEur("");
      setInvoiceNumber("");
      setNotes("");
      closeModal();
      router.refresh();
    } catch {
      setError("Error de red al guardar el gasto.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        onClick={openModal}
        className="gap-1.5 shadow-sm"
      >
        <Plus className="h-4 w-4" />
        <span>Registrar gasto</span>
      </Button>

      {/* modern-web-guidance: native modal <dialog>, no role="dialog" or aria-modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl backdrop-blur-md"
      >
        <header className="mb-4 flex items-center justify-between gap-4 border-b border-border/80 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Calculator className="h-4 w-4" />
            </span>
            <div>
              <h3 id={titleId} className="text-base font-semibold text-foreground">
                Gasto Mensual de Canal
              </h3>
              <p className="text-xs text-muted-foreground">Tienda: {storeName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="exp-channel"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Canal / Marketplace
            </label>
            <Input
              id="exp-channel"
              list="channel-presets"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              required
              autoFocus
              className="text-xs"
            />
            <datalist id="channel-presets">
              {PRESET_CHANNELS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="exp-month"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400"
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
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                Año
              </label>
              <Input
                id="exp-year"
                type="number"
                min={2020}
                max={2100}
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
            <p role="alert" className="text-xs text-rose-300 font-medium">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800/80">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={closeModal}
            >
              Cancelar
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Guardando..." : "Guardar gasto"}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
