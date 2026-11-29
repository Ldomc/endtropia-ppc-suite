"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NewIncidentDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: {
    channel_key: string;
    subject: string;
    customer_name?: string;
    external_order_id?: string;
    is_incident: boolean;
    body: string;
  }) => Promise<void>;
}

export function NewIncidentDialog({ open, onClose, onCreate }: NewIncidentDialogProps) {
  const [channelKey, setChannelKey] = useState("pccomponentes");
  const [subject, setSubject] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [orderId, setOrderId] = useState("");
  const [isIncident, setIsIncident] = useState(true);
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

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
        is_incident: isIncident,
        body: body.trim(),
      });
      setSubject("");
      setCustomerName("");
      setOrderId("");
      setBody("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creando incidencia.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold">Registrar incidencia / ticket</h3>
          <button
            type="button"
            onClick={onClose}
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

          <label className="block text-xs font-medium">
            Asunto
            <input
              type="text"
              required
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
            Detalle inicial
            <textarea
              required
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Describe el caso, motivo o seguimiento..."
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
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Crear ticket"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
