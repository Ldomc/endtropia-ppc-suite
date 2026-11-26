"use client";

// Endtropia Hub — Collapsible Active Stock Reservations Panel (Phase 6A)

import { useState } from "react";
import { ChevronDown, ChevronRight, Clock, Unlock } from "lucide-react";
import type { ActiveReservationRow } from "./types";

interface ActiveReservationsPanelProps {
  reservations: ActiveReservationRow[];
  canManage: boolean;
  busyReservationId: string | null;
  onReleaseReservation: (reservationId: string) => void;
}

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("es-ES", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function ActiveReservationsPanel({
  reservations,
  canManage,
  busyReservationId,
  onReleaseReservation,
}: ActiveReservationsPanelProps) {
  const [open, setOpen] = useState(reservations.length > 0);

  return (
    <div className="rounded-2xl border border-border/80 bg-card shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-semibold text-foreground hover:bg-muted/30 transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          <Clock className="h-4 w-4 text-blue-500" />
          <span>Reservas temporales de stock activas ({reservations.length})</span>
        </span>
        <span className="text-[11px] font-normal text-muted-foreground">
          Bloqueadas hasta que el pedido entre en WooCommerce
        </span>
      </button>

      {open && (
        <div className="px-5 pb-4 pt-1 border-t border-border/50">
          {reservations.length === 0 ? (
            <p className="text-xs text-muted-foreground py-3">
              No hay unidades bloqueadas en este momento.
            </p>
          ) : (
            <div className="divide-y divide-border/50 text-xs">
              {reservations.map((r) => (
                <div key={r.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono font-semibold text-foreground">{r.sku || "SIN-SKU"}</span>
                    <span className="mx-2 text-muted-foreground">·</span>
                    <span className="text-foreground">{r.product_title}</span>
                    <div className="text-[11px] text-muted-foreground">
                      Canal <strong className="capitalize">{r.channel_key}</strong> · Pedido{" "}
                      <code className="font-mono">{r.order_reference || "—"}</code> · Expira {formatDate(r.expires_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-700 dark:text-blue-300">
                      -{r.quantity} ud.
                    </span>
                    {canManage && (
                      <button
                        type="button"
                        disabled={busyReservationId === r.id}
                        onClick={() => onReleaseReservation(r.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-40 cursor-pointer"
                      >
                        <Unlock className="h-3 w-3" />
                        <span>Liberar</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
