"use client";

// Endtropia Hub — Native <dialog> Modal for Manual KuantoKusta Order Rejection (PATCH /kms/orders/{id}/cancel)

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import type { MarketplaceOrderRecord } from "@/lib/marketplaces/orders/types";

interface CancellationReason {
  id: string;
  reason: string;
}

interface KuantoKustaRejectModalProps {
  storeId: string;
  order: MarketplaceOrderRecord | null;
  onClose: () => void;
  onRejected: (externalOrderId: string) => Promise<void>;
}

export function KuantoKustaRejectModal({
  storeId,
  order,
  onClose,
  onRejected,
}: KuantoKustaRejectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reasons, setReasons] = useState<CancellationReason[]>([]);
  const [reasonId, setReasonId] = useState("");
  const [loadingReasons, setLoadingReasons] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (order) {
      if (!dialog.open) dialog.showModal();
      setError(null);
      setLoadingReasons(true);
      fetch(`/api/stores/${storeId}/marketplaces/orders/kuantokusta-cancel`, { cache: "no-store" })
        .then(async (res) => {
          const json = (await res.json().catch(() => ({}))) as {
            reasons?: CancellationReason[];
            error?: string;
          };
          if (!res.ok) throw new Error(json.error || "No se pudieron cargar los motivos.");
          const list = json.reasons ?? [];
          setReasons(list);
          setReasonId((prev) => (list.some((r) => r.id === prev) ? prev : list[0]?.id ?? ""));
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : "Error cargando motivos.");
        })
        .finally(() => setLoadingReasons(false));
    } else if (dialog.open) {
      dialog.close();
    }
  }, [order, storeId]);

  const handleConfirm = async () => {
    if (!order || !reasonId) return;
    setSubmitting(true);
    setError(null);
    const chosen = reasons.find((r) => r.id === reasonId);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/orders/kuantokusta-cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: order.id,
          reason_id: reasonId,
          reason_label: chosen?.reason,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error || "No se pudo rechazar el pedido en KuantoKusta.");
        return;
      }
      await onRejected(order.external_order_id);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="kk-reject-title"
      className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-foreground shadow-xl backdrop:bg-black/50"
    >
      {order && (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <h2 id="kk-reject-title" className="text-sm font-semibold">
                Rechazar pedido en KuantoKusta
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="rounded-lg p-1 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-xl border border-border/70 bg-muted/30 p-3 text-xs space-y-1">
            <div className="font-mono font-semibold text-foreground">{order.external_order_id}</div>
            <div className="text-muted-foreground truncate">{order.product_title || "Pedido KuantoKusta"}</div>
          </div>

          <label className="block space-y-1.5 text-xs">
            <span className="font-medium text-muted-foreground">Motivo oficial de cancelación (KMS)</span>
            {loadingReasons ? (
              <div className="min-h-[40px] rounded-xl border border-border/80 bg-muted/30 px-3 flex items-center text-muted-foreground animate-pulse">
                Cargando motivos desde KuantoKusta...
              </div>
            ) : (
              <select
                value={reasonId}
                disabled={submitting || reasons.length === 0}
                onChange={(e) => setReasonId(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-border/80 bg-background px-3 text-xs text-foreground"
              >
                {reasons.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.reason}
                  </option>
                ))}
              </select>
            )}
          </label>

          {error && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="min-h-[38px] px-3.5 rounded-xl border border-border/80 bg-background text-xs font-medium hover:bg-muted cursor-pointer"
            >
              Volver
            </button>
            <button
              type="button"
              disabled={submitting || loadingReasons || !reasonId}
              onClick={handleConfirm}
              className="min-h-[38px] px-4 rounded-xl bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 text-xs font-semibold cursor-pointer"
            >
              {submitting ? "Rechazando..." : "Confirmar rechazo"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
