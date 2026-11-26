"use client";

// Endtropia Hub — Unified Marketplace Orders & Auto-Acceptance Panel (Phase 6A)
// Displays stock alerts (manual rejection policy), active reservations, manual check trigger & recent orders

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import type { MarketplaceOrderRecord, StoreOrdersRunResult } from "@/lib/marketplaces/orders/types";

interface OrdersApiResponse {
  module_enabled: boolean;
  can_manage: boolean;
  active_reservations_qty: number;
  insufficient_stock_count: number;
  orders: MarketplaceOrderRecord[];
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  woo_synced: {
    label: "En WooCommerce",
    cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  },
  accepted: {
    label: "Aceptado (esperando envío)",
    cls: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30",
  },
  insufficient_stock: {
    label: "Sin stock · Revisar",
    cls: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/40",
  },
  manual_resolved: {
    label: "Resuelto manual",
    cls: "bg-muted text-muted-foreground border-border/70",
  },
  pending_acceptance: {
    label: "Pendiente",
    cls: "bg-muted text-muted-foreground border-border/70",
  },
  failed: {
    label: "Error",
    cls: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
  },
};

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

export function MarketplaceOrdersCard({ storeId }: { storeId: string }) {
  const [data, setData] = useState<OrdersApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/orders`, { cache: "no-store" });
      if (!res.ok) return;
      setData((await res.json()) as OrdersApiResponse);
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleRunNow = async () => {
    setRunning(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        result?: StoreOrdersRunResult;
      };
      if (!res.ok) {
        setNotice(json.error || "No se pudo ejecutar la revisión de pedidos.");
        return;
      }
      const channels = json.result?.channels ?? [];
      const accepted = channels.reduce((s, c) => s + c.accepted, 0);
      const synced = channels.reduce((s, c) => s + c.wooSynced, 0);
      const shortages = channels.reduce((s, c) => s + c.insufficientStock, 0);
      setNotice(
        channels.length === 0
          ? "No hay canales con credenciales de pedidos activas."
          : `Revisión completada (${channels.length} canal/es): ${accepted} aceptado(s), ${synced} creado(s) en Woo, ${shortages} sin stock.`
      );
      await loadOrders();
    } finally {
      setRunning(false);
    }
  };

  const handleMarkResolved = async (id: string) => {
    setResolvingId(id);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/orders`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "mark_resolved" }),
      });
      if (res.ok) await loadOrders();
    } finally {
      setResolvingId(null);
    }
  };

  if (loading || !data) {
    return (
      <section className="rounded-2xl border border-border/70 bg-card/60 p-5 text-xs text-muted-foreground animate-pulse">
        Cargando motor de pedidos y reservas...
      </section>
    );
  }

  return (
    <section className="space-y-3.5" aria-labelledby="hub-orders-engine">
      {data.insufficient_stock_count > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3.5 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              <strong>{data.insufficient_stock_count}</strong>{" "}
              {data.insufficient_stock_count === 1
                ? "pedido de marketplace sin stock suficiente"
                : "pedidos de marketplaces sin stock suficiente"}
              . Quedan en espera de decisión manual (nunca se rechazan automáticamente).
            </span>
          </div>
          <Link href="/stores" className="font-semibold underline hover:opacity-80">
            Configurar alertas Telegram →
          </Link>
        </div>
      )}

      <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <PackageCheck className="h-4 w-4 text-primary" />
              <h2 id="hub-orders-engine" className="text-sm font-semibold text-foreground">
                Pedidos &amp; Auto-Aceptación de Marketplaces
              </h2>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  data.module_enabled
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                    : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                }`}
              >
                {data.module_enabled ? "Auto-aceptación activa" : "Módulo inactivo"}
              </span>
              {data.active_reservations_qty > 0 && (
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300 inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {data.active_reservations_qty} uds. reservadas
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Reserva stock atómicamente antes de aceptar (Mirakl &amp; KuantoKusta) e inyecta pedidos en WooCommerce sin duplicados.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!data.module_enabled && (
              <Link
                href="/admin"
                className="min-h-[38px] px-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold inline-flex items-center"
              >
                Activar en /admin →
              </Link>
            )}
            {data.can_manage && (
              <button
                type="button"
                disabled={running || !data.module_enabled}
                onClick={handleRunNow}
                className="min-h-[38px] px-3.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${running ? "animate-spin" : ""}`} />
                <span>{running ? "Revisando..." : "Revisar pedidos ahora"}</span>
              </button>
            )}
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-border/80 bg-muted/40 px-3.5 py-2 text-xs text-foreground"
          >
            {notice}
          </div>
        )}

        {data.orders.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3">
            Todavía no se han procesado pedidos de marketplaces para esta tienda.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/60 text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Canal</th>
                  <th className="py-2 pr-3 font-medium">Pedido</th>
                  <th className="py-2 pr-3 font-medium">Producto / Cliente</th>
                  <th className="py-2 pr-3 font-medium text-right">Importe</th>
                  <th className="py-2 pr-3 font-medium">Estado</th>
                  <th className="py-2 pr-3 font-medium">WooCommerce</th>
                  <th className="py-2 font-medium text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {data.orders.slice(0, 15).map((order) => {
                  const badge = STATUS_BADGE[order.sync_status] ?? STATUS_BADGE.pending_acceptance!;
                  return (
                    <tr key={order.id} className="hover:bg-muted/30">
                      <td className="py-2.5 pr-3 font-medium capitalize text-foreground">
                        {order.channel_key}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-foreground">
                        <div>{order.external_order_id}</div>
                        <div className="text-[10px] text-muted-foreground">{formatDate(order.updated_at)}</div>
                      </td>
                      <td className="py-2.5 pr-3 max-w-[260px]">
                        <div className="truncate font-medium text-foreground">{order.product_title || "—"}</div>
                        <div className="truncate text-[11px] text-muted-foreground">
                          {order.last_error || order.customer_name || "—"}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono font-semibold text-foreground whitespace-nowrap">
                        {Number(order.total_price || 0).toFixed(2)} {order.currency}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                          {order.sync_status === "insufficient_stock" && <AlertTriangle className="h-3 w-3" />}
                          {order.sync_status === "woo_synced" && <CheckCircle2 className="h-3 w-3" />}
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-foreground">
                        {order.woo_order_id ? `#${order.woo_order_id}` : "—"}
                      </td>
                      <td className="py-2.5 text-right">
                        {data.can_manage && order.sync_status === "insufficient_stock" ? (
                          <button
                            type="button"
                            disabled={resolvingId === order.id}
                            onClick={() => handleMarkResolved(order.id)}
                            className="text-[11px] font-semibold text-primary hover:underline disabled:opacity-40 cursor-pointer"
                          >
                            {resolvingId === order.id ? "..." : "Marcar resuelto"}
                          </button>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
