"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";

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
      <button
        type="button"
        onClick={openModal}
        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-400"
      >
        <Plus className="h-3.5 w-3.5" />
        Registrar gasto
      </button>

      {/* modern-web-guidance: native modal <dialog>, no role="dialog" or aria-modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl"
      >
        <header className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h3 id={titleId} className="text-base font-semibold text-white">
              Gasto mensual de canal
            </h3>
            <p className="text-xs text-slate-400">Tienda: {storeName}</p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="exp-channel" className="mb-1 block text-xs text-slate-400">
              Canal / Marketplace
            </label>
            <input
              id="exp-channel"
              list="channel-presets"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              required
              autoFocus
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
            <datalist id="channel-presets">
              {PRESET_CHANNELS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="exp-month" className="mb-1 block text-xs text-slate-400">
                Mes (1-12)
              </label>
              <input
                id="exp-month"
                type="number"
                min={1}
                max={12}
                value={periodMonth}
                onChange={(e) => setPeriodMonth(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="exp-year" className="mb-1 block text-xs text-slate-400">
                Año
              </label>
              <input
                id="exp-year"
                type="number"
                min={2020}
                max={2100}
                value={periodYear}
                onChange={(e) => setPeriodYear(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="exp-cost" className="mb-1 block text-xs text-slate-400">
                Importe neto (€)
              </label>
              <input
                id="exp-cost"
                type="number"
                step="0.01"
                min={0}
                value={costEur}
                onChange={(e) => setCostEur(e.target.value)}
                required
                placeholder="450.00"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="exp-invoice" className="mb-1 block text-xs text-slate-400">
                Nº Factura (opcional)
              </label>
              <input
                id="exp-invoice"
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="INV-2026-11"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="exp-notes" className="mb-1 block text-xs text-slate-400">
              Notas (opcional)
            </label>
            <input
              id="exp-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. CPC mensual Idealo"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {error ? (
            <p role="alert" className="text-xs text-rose-300">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-500 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-400 disabled:opacity-60"
            >
              {saving ? "Guardando..." : "Guardar gasto"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
