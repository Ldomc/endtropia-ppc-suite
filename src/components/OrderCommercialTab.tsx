"use client";

import { useState } from "react";
import { MessageCircle, Phone, Save } from "lucide-react";
import { formatEur } from "@/lib/format";
import { normalizePhone } from "@/lib/fraud/identityMatching";
import type { LeadStatus, OrderRecord } from "@/types/domain";

interface OrderCommercialTabProps {
  order: OrderRecord;
  storeName: string;
  canEdit: boolean;
  onSaved: (status: LeadStatus, notes: string | null) => void;
}

const LEAD_OPTIONS: Array<{ value: LeadStatus; label: string }> = [
  { value: "pending", label: "Pendiente de contactar" },
  { value: "contacted", label: "Contactado / En seguimiento" },
  { value: "recovered", label: "Venta recuperada" },
  { value: "discarded", label: "Descartado" },
  { value: "fraud", label: "Fraude / Sospechoso" },
];

export function OrderCommercialTab({
  order,
  storeName,
  canEdit,
  onSaved,
}: OrderCommercialTabProps) {
  const [leadStatus, setLeadStatus] = useState<LeadStatus>(order.lead_status ?? "pending");
  const [notes, setNotes] = useState(order.crm_notes ?? "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const phone9 = normalizePhone(order.customer_phone);
  const firstName = (order.customer_name ?? "").trim().split(/\s+/)[0] ?? "";
  const waText = encodeURIComponent(
    `Hola ${firstName}, te escribo de ${storeName} respecto a tu pedido #${order.woo_order_id} (${formatEur(order.revenue)}). ¿Tuviste algún inconveniente con el pago o la financiación?`
  );
  const waUrl = phone9.length >= 9 ? `https://wa.me/34${phone9}?text=${waText}` : null;
  const telUrl = phone9.length >= 8 ? `tel:+34${phone9}` : null;

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/orders/${order.id}/crm`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_id: order.store_id,
          lead_status: leadStatus,
          crm_notes: notes.trim() || null,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(json.error ?? "No se pudo actualizar el CRM.");
        return;
      }
      setFeedback("Seguimiento comercial guardado.");
      onSaved(leadStatus, notes.trim() || null);
    } catch {
      setFeedback("Error de red al guardar notas CRM.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-4 text-xs space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-foreground">
            {order.customer_name || "Cliente sin nombre"}
          </span>
          <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-300">
            {formatEur(order.revenue)}
          </span>
        </div>
        <div className="grid gap-1 text-muted-foreground sm:grid-cols-2">
          <span>Email: {order.customer_email || "—"}</span>
          <span>Teléfono: {order.customer_phone || "—"}</span>
          <span>Ciudad: {order.customer_city || "—"}</span>
          <span>Pasarela: {order.payment_method_title || order.payment_method || "—"}</span>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 shadow-sm"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp 1 clic
            </a>
          ) : null}
          {telUrl ? (
            <a
              href={telUrl}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              <Phone className="h-3.5 w-3.5" />
              Llamar
            </a>
          ) : null}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <div>
          <label htmlFor="crm-status" className="mb-1 block text-xs text-muted-foreground">
            Estado de Rescate Comercial
          </label>
          <select
            id="crm-status"
            value={leadStatus}
            disabled={!canEdit}
            onChange={(e) => setLeadStatus(e.target.value as LeadStatus)}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-indigo-500 focus:outline-none disabled:opacity-60"
          >
            {LEAD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="crm-notes" className="mb-1 block text-xs text-muted-foreground">
            Bitácora comercial
          </label>
          <textarea
            id="crm-notes"
            rows={4}
            disabled={!canEdit}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej. Llamado al cliente, problema de límite en tarjeta; enviado enlace de pago Bizum..."
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-indigo-500 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <span role="status" className="text-xs text-muted-foreground">
            {feedback ?? (!canEdit ? "Solo owner/admin puede editar el CRM." : "")}
          </span>
          {canEdit ? (
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-500 shadow-sm disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Guardando..." : "Guardar seguimiento"}
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
