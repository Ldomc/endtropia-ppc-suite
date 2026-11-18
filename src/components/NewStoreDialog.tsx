"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Store, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
      const json = (await res.json()) as {
        store?: { slug: string };
        error?: string;
      };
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
      router.push(
        `/stores?store=${encodeURIComponent(json.store.slug)}&created=1`
      );
      router.refresh();
    } catch {
      setError("Error de red al crear la tienda.");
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
        className="gap-1.5 shadow-md shadow-indigo-600/25"
      >
        <Plus className="h-4 w-4" />
        <span>Nueva tienda</span>
      </Button>

      {/* modern-web-guidance (dialog): native modal, no role="dialog" or aria-modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl backdrop-blur-md"
      >
        <header className="mb-4 flex items-center justify-between gap-4 border-b border-border/80 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <Store className="h-4 w-4" />
            </span>
            <div>
              <h3 id={titleId} className="text-base font-semibold text-foreground">
                Alta Rápida de Tienda
              </h3>
              <p className="text-xs text-muted-foreground">
                Secretos únicos, rol owner y plugin WooCommerce listo en &lt; 2 min
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="store-name"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Nombre comercial
            </label>
            <Input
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
              className="text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label
                htmlFor="store-slug"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                Slug (identificador)
              </label>
              <Input
                id="store-slug"
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                placeholder="techshop-espana"
                className="text-xs font-mono"
              />
            </div>
            <div>
              <label
                htmlFor="store-currency"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                Moneda
              </label>
              <select
                id="store-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-700/80 bg-slate-950/80 px-2.5 py-1 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              >
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="store-url"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              URL de WooCommerce (opcional)
            </label>
            <Input
              id="store-url"
              type="url"
              value={wooBaseUrl}
              onChange={(e) => setWooBaseUrl(e.target.value)}
              placeholder="https://mitienda.com"
              className="text-xs font-mono"
            />
          </div>

          <div>
            <label
              htmlFor="store-tg"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Telegram Chat ID para alertas (opcional)
            </label>
            <Input
              id="store-tg"
              type="text"
              value={telegramChatId}
              onChange={(e) => setTelegramChatId(e.target.value)}
              placeholder="-1001234567890"
              className="text-xs font-mono"
            />
          </div>

          {error ? (
            <p role="alert" className="text-xs text-rose-500 dark:text-rose-300 font-medium">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 pt-3 border-t border-border/80">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => dialogRef.current?.close()}
            >
              Cancelar
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Creando..." : "Crear tienda"}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
