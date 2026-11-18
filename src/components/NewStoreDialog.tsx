"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { slugifyStoreName } from "@/lib/stores/pluginGenerator";

export function NewStoreDialog() {
  const router = useRouter();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [currency, setCurrency] = useState("EUR");
  const [wooBaseUrl, setWooBaseUrl] = useState("");
  const [telegramChatId, setTelegramChatId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // modern-web-guidance (dialog): pointer-bounds light-dismiss fallback when closedby is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || slugifyStoreName(name),
          currency,
          woo_base_url: wooBaseUrl.trim() || null,
          telegram_chat_id: telegramChatId.trim() || null,
        }),
      });
      const json = (await res.json()) as { store?: { slug: string }; error?: string };
      if (!res.ok || !json.store) {
        setError(json.error ?? "No se pudo crear la tienda.");
        return;
      }

      setName("");
      setSlug("");
      setSlugTouched(false);
      setWooBaseUrl("");
      setTelegramChatId("");
      dialogRef.current?.close();
      router.push(`/stores?store=${encodeURIComponent(json.store.slug)}&created=1`);
      router.refresh();
    } catch {
      setError("Error de red al crear la tienda.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-indigo-400"
      >
        <Plus className="h-3.5 w-3.5" />
        Nueva tienda
      </button>

      {/* modern-web-guidance (dialog): native modal, no role="dialog" or aria-modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl"
      >
        <header className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h3 id={titleId} className="text-base font-semibold text-white">
              Alta rápida de tienda
            </h3>
            <p className="text-xs text-slate-400">
              Genera secretos únicos, rol owner y plugin WordPress listo en &lt; 2 min.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="store-name" className="mb-1 block text-xs text-slate-400">
              Nombre comercial
            </label>
            <input
              id="store-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugifyStoreName(e.target.value));
              }}
              placeholder="Ej. TechShop España"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label htmlFor="store-slug" className="mb-1 block text-xs text-slate-400">
                Slug (identificador)
              </label>
              <input
                id="store-slug"
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                placeholder="techshop-espana"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="store-currency" className="mb-1 block text-xs text-slate-400">
                Moneda
              </label>
              <select
                id="store-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="store-url" className="mb-1 block text-xs text-slate-400">
              URL de WooCommerce (opcional)
            </label>
            <input
              id="store-url"
              type="url"
              value={wooBaseUrl}
              onChange={(e) => setWooBaseUrl(e.target.value)}
              placeholder="https://mitienda.com"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="store-tg" className="mb-1 block text-xs text-slate-400">
              Telegram Chat ID para rescate (opcional)
            </label>
            <input
              id="store-tg"
              type="text"
              value={telegramChatId}
              onChange={(e) => setTelegramChatId(e.target.value)}
              placeholder="-1001234567890"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-indigo-500 focus:outline-none"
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
              onClick={() => dialogRef.current?.close()}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-500 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-400 disabled:opacity-60"
            >
              {saving ? "Creando..." : "Crear tienda"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
