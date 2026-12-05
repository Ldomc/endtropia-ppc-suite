"use client";

// Endtropia Hub — Native Modal Dialog for New Incident / Mirakl Order Thread (OR43)
// Follows modern-web-guidance (dialog): native <dialog> + showModal(), no role/aria-modal, closedby light-dismiss fallback

import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface CreateIncidentInput {
  channel_key: string;
  subject: string;
  customer_name?: string;
  external_order_id?: string;
  order_line_id?: string;
  recipient_type: "CUSTOMER" | "OPERATOR";
  is_incident: boolean;
  body: string;
}

interface NewIncidentDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: CreateIncidentInput) => Promise<void>;
}

const MIRAKL_CHANNELS = new Set([
  "pccomponentes",
  "mediamarkt",
  "carrefour",
  "phonehouse",
  "worten",
  "elcorteingles",
  "conforama",
  "decathlon",
  "pixmania",
]);

export function NewIncidentDialog({ open, onClose, onCreate }: NewIncidentDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [channelKey, setChannelKey] = useState("pccomponentes");
  const [subject, setSubject] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [orderId, setOrderId] = useState("");
  const [orderLineId, setOrderLineId] = useState("");
  const [recipientType, setRecipientType] = useState<"CUSTOMER" | "OPERATOR">("CUSTOMER");
  const [isIncident, setIsIncident] = useState(true);
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setError(null);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onCreate({
        channel_key: channelKey,
        subject: subject.trim(),
        customer_name: customerName.trim() || undefined,
        external_order_id: orderId.trim() || undefined,
        order_line_id: orderLineId.trim() || undefined,
        recipient_type: recipientType,
        is_incident: isIncident,
        body: body.trim(),
      });
      setSubject("");
      setCustomerName("");
      setOrderId("");
      setOrderLineId("");
      setBody("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creando incidencia.");
    } finally {
      setSaving(false);
    }
  }

  const willSendMirakl = MIRAKL_CHANNELS.has(channelKey) && Boolean(orderId.trim());

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xl backdrop:bg-black/60"
    >
      <div className="mb-4 flex items-center justify-between">
        <h1 id={titleId} className="text-base font-semibold">
          Registrar incidencia / ticket
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar"
          className="rounded-md p-1 text-muted-foreground hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs font-medium">
            Canal
            <select
              value={channelKey}
              onChange={(e) => setChannelKey(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm"
            >
              <option value="pccomponentes">PcComponentes</option>
              <option value="mediamarkt">MediaMarkt</option>
              <option value="carrefour">Carrefour</option>
              <option value="phonehouse">PhoneHouse</option>
              <option value="worten">Worten</option>
              <option value="elcorteingles">El Corte Inglés</option>
              <option value="conforama">Conforama</option>
              <option value="decathlon">Decathlon</option>
              <option value="pixmania">Pixmania</option>
              <option value="backmarket">BackMarket</option>
              <option value="kuantokusta">KuantoKusta</option>
              <option value="manual">Interno / WooCommerce</option>
            </select>
          </label>
          <label className="block text-xs font-medium">
            Pedido (opcional)
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Ej. ORD-12345"
              className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm"
            />
          </label>
        </div>

        {willSendMirakl && (
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-primary/25 bg-primary/5 p-2.5 text-xs">
            <label className="block font-medium">
              Destinatario Mirakl (OR43)
              <select
                value={recipientType}
                onChange={(e) => setRecipientType(e.target.value as "CUSTOMER" | "OPERATOR")}
                className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1 text-xs"
              >
                <option value="CUSTOMER">Cliente</option>
                <option value="OPERATOR">Operador marketplace</option>
              </select>
            </label>
            <label className="block font-medium">
              Línea de pedido (opcional)
              <input
                type="text"
                value={orderLineId}
                onChange={(e) => setOrderLineId(e.target.value)}
                placeholder="Ej. ORD-12345-1"
                className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1 text-xs"
              />
            </label>
          </div>
        )}

        <label className="block text-xs font-medium">
          Asunto
          <input
            type="text"
            required
            autoFocus
            minLength={3}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ej. Rotura en transporte / solicitud factura"
            className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm"
          />
        </label>

        <label className="block text-xs font-medium">
          Cliente (opcional)
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nombre del cliente"
            className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm"
          />
        </label>

        <label className="block text-xs font-medium">
          Mensaje / detalle inicial
          <textarea
            required
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Describe el caso o escribe el mensaje inicial..."
            className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm"
          />
        </label>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={isIncident}
            onChange={(e) => setIsIncident(e.target.checked)}
          />
          Marcar como incidencia prioritaria
        </label>

        {error && <p className="text-xs text-destructive">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => dialogRef.current?.close()}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Guardando..." : willSendMirakl ? "Enviar a Mirakl" : "Crear ticket"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
