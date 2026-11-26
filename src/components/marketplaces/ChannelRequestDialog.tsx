"use client";

// Endtropia Hub — Native Modal Dialog for Channel Activation Request / Suggestion
// Follows modern-web-guidance (dialog): native <dialog> + showModal(), no role/aria-modal, closedby light-dismiss fallback

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Mail, X } from "lucide-react";
import {
  SUPPORT_REQUEST_EMAIL,
  type ChannelCatalogEntry,
} from "@/lib/marketplaces/channelCatalog";

interface ChannelRequestDialogProps {
  open: boolean;
  channel: ChannelCatalogEntry | null; // null => "Sugerir un canal"
  storeName: string;
  userEmail: string;
  isSuperAdmin: boolean;
  onClose: () => void;
  onSubmitted: (channelKey: string, channelName: string, note: string) => void;
}

export function ChannelRequestDialog({
  open,
  channel,
  storeName,
  userEmail,
  isSuperAdmin,
  onClose,
  onSubmitted,
}: ChannelRequestDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [suggestedName, setSuggestedName] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);

  const isSuggestion = channel === null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setSuggestedName("");
      setNote("");
      setCopied(false);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback when closedby="any" is unsupported (bounding-box pointerdown + pointerup)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleNativeClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleNativeClose);

    if ("closedBy" in HTMLDialogElement.prototype) {
      return () => dialog.removeEventListener("close", handleNativeClose);
    }

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("close", handleNativeClose);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose]);

  const targetName = channel ? channel.name : suggestedName.trim() || "Nuevo canal";
  const mailSubject = encodeURIComponent(
    `[Endtropia Hub] ${isSuggestion ? "Sugerencia de canal" : "Solicitud de activación"}: ${targetName} (${storeName})`
  );
  const mailBody = encodeURIComponent(
    `Hola equipo Endtropia,\n\nTienda: ${storeName}\nUsuario: ${userEmail}\nCanal: ${targetName}\n\nNotas:\n${note.trim() || "(sin comentarios adicionales)"}\n`
  );
  const mailtoHref = `mailto:${SUPPORT_REQUEST_EMAIL}?subject=${mailSubject}&body=${mailBody}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSuggestion && !suggestedName.trim()) return;
    const key = channel ? channel.key : `suggested_${suggestedName.trim().toLowerCase().replace(/\s+/g, "_")}`;
    onSubmitted(key, targetName, note.trim());
    window.location.href = mailtoHref;
    dialogRef.current?.close("submit");
  };

  const handleCopySummary = async () => {
    const summary = `Solicitud canal ${targetName} — Tienda: ${storeName} (${userEmail})${note.trim() ? ` | Notas: ${note.trim()}` : ""}`;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      className="w-[min(560px,calc(100vw-2rem))] rounded-2xl border border-border/80 bg-card p-0 text-foreground shadow-2xl"
    >
      <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 id={titleId} className="text-lg font-bold tracking-tight text-foreground">
              {isSuggestion ? "Sugerir un nuevo canal" : `Solicitar ${channel.name}`}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isSuggestion ? "Evaluamos nuevas integraciones según demanda" : channel.familyLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close("cancel")}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Value Bullets */}
        <ul className="space-y-2.5 text-xs text-foreground/90">
          {[
            "Nuestro equipo activa el canal directamente en tu tienda",
            "Configuramos reglas comerciales y mapeo de estados contigo",
            "Tu catálogo actual se reutiliza sin duplicar productos",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span className="h-5 w-5 shrink-0 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Check className="h-3 w-3" />
              </span>
              <span className="pt-0.5">{item}</span>
            </li>
          ))}
        </ul>

        {isSuggestion && (
          <label className="block space-y-1.5 text-xs font-medium text-foreground">
            <span>Nombre del marketplace o comparador</span>
            <input
              type="text"
              required
              autoFocus
              value={suggestedName}
              onChange={(e) => setSuggestedName(e.target.value)}
              placeholder="Ej: Leroy Merlin, El Corte Inglés, Pixmania…"
              className="w-full min-h-[42px] rounded-xl border border-border/80 bg-background px-3 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </label>
        )}

        <label className="block space-y-1.5 text-xs font-medium text-foreground">
          <span>¿Algo que debamos saber? (opcional)</span>
          <textarea
            rows={3}
            autoFocus={!isSuggestion}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Categorías prioritarias, si ya tienes cuenta seller, plazos o dudas…"
            className="w-full rounded-xl border border-border/80 bg-background px-3 py-2.5 text-xs text-foreground focus:border-primary focus:outline-none resize-none"
          />
        </label>

        <div className="rounded-xl bg-muted/50 border border-border/60 px-3.5 py-2.5 text-[11px] text-muted-foreground space-y-1">
          <p>
            Enviaremos tu solicitud a <strong className="text-foreground">{SUPPORT_REQUEST_EMAIL}</strong> y responderemos a{" "}
            <strong className="text-foreground">{userEmail}</strong>.
          </p>
          {isSuperAdmin && (
            <p>
              Como Super Admin también puedes gestionar módulos directamente en{" "}
              <Link href="/admin" className="text-primary font-semibold hover:underline inline-flex items-center gap-0.5">
                /admin <ExternalLink className="h-3 w-3" />
              </Link>
              .
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={handleCopySummary}
            className="min-h-[40px] px-3 rounded-xl border border-border/80 bg-background text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Copiado" : "Copiar texto"}</span>
          </button>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={() => dialogRef.current?.close("cancel")}
              className="min-h-[42px] px-4 rounded-xl border border-border/80 bg-background text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSuggestion && !suggestedName.trim()}
              className="min-h-[42px] px-5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 disabled:opacity-50 inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Enviar solicitud</span>
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
