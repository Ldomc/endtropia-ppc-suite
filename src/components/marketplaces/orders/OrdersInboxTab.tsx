"use client";

// Endtropia Hub — Marketplace Orders Inbox & Active Reservations Tab

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, RotateCw, Search } from "lucide-react";
import type { MarketplaceOrderRecord } from "@/lib/marketplaces/orders/types";
import { ActiveReservationsPanel } from "./ActiveReservationsPanel";
import type { ActiveReservationRow } from "./types";

interface OrdersInboxTabProps {
  orders: MarketplaceOrderRecord[];
  reservations: ActiveReservationRow[];
  wooBaseUrl: string | null;
  canManage: boolean;
  busyOrderId: string | null;
  busyReservationId: string | null;
  onRetryOrder: (id: string) => void;
  onMarkResolved: (id: string) => void;
  onRejectKuantoKustaOrder: (order: MarketplaceOrderRecord) => void;
  onReleaseReservation: (reservationId: string) => void;
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  woo_synced: { label: "En WooCommerce", cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" },
  accepted: { label: "Aceptado (esperando envío)", cls: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30" },
  insufficient_stock: { label: "Sin stock · Revisar", cls: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/40" },
  manual_resolved: { label: "Resuelto manual", cls: "bg-muted text-muted-foreground border-border/70" },
  pending_acceptance: { label: "Pendiente", cls: "bg-muted text-muted-foreground border-border/70" },
  failed: { label: "Error", cls: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30" },
};

const STATUS_FILTERS: Array<{ id: string; label: string }> = [
  { id: "all", label: "Todos" },
  { id: "insufficient_stock", label: "Sin stock" },
  { id: "accepted", label: "Aceptados" },
  { id: "woo_synced", label: "En WooCommerce" },
  { id: "failed", label: "Con error" },
];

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

export function OrdersInboxTab({
  orders,
  reservations,
  wooBaseUrl,
  canManage,
  busyOrderId,
  busyReservationId,
  onRetryOrder,
  onMarkResolved,
  onRejectKuantoKustaOrder,
  onReleaseReservation,
}: OrdersInboxTabProps) {
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const channelsPresent = useMemo(
    () => Array.from(new Set(orders.map((o) => o.channel_key))).sort(),
    [orders]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (channelFilter !== "all" && o.channel_key !== channelFilter) return false;
      if (statusFilter !== "all" && o.sync_status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${o.external_order_id} ${o.product_title ?? ""} ${o.customer_name ?? ""} ${o.woo_order_id ?? ""} ${o.last_error ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [orders, search, channelFilter, statusFilter]);

  const cleanWooOrigin = wooBaseUrl ? wooBaseUrl.replace(/\/+$/, "") : null;

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-border/80 bg-card p-4 space-y-3 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por pedido, SKU, producto o cliente..."
              className="w-full min-h-[38px] pl-8 pr-3 rounded-xl border border-border/80 bg-background text-xs text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  statusFilter === f.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {channelsPresent.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/50 text-[11px]">
            <span className="text-muted-foreground mr-1">Canal:</span>
            {["all", ...channelsPresent].map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannelFilter(ch)}
                className={`px-2.5 py-1 rounded-full border capitalize transition-colors cursor-pointer ${
                  channelFilter === ch
                    ? "border-primary bg-primary/10 text-primary font-semibold"
                    : "border-border/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                {ch === "all" ? "Todos" : ch}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
        {filtered.length === 0 ? (
          <p className="text-xs text-muted-foreground py-8 text-center">
            {orders.length === 0
              ? "Todavía no se han procesado pedidos de marketplaces para esta tienda. Pulsa «Revisar pedidos ahora» para consultar tus canales activos."
              : "Ningún pedido coincide con los filtros seleccionados."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/60 text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Canal</th>
                  <th className="py-2 pr-3 font-medium">Pedido</th>
                  <th className="py-2 pr-3 font-medium">Producto / Detalle</th>
                  <th className="py-2 pr-3 font-medium text-right">Importe</th>
                  <th className="py-2 pr-3 font-medium">Estado</th>
                  <th className="py-2 pr-3 font-medium">WooCommerce</th>
                  <th className="py-2 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filtered.map((order) => {
                  const badge = STATUS_BADGE[order.sync_status] ?? STATUS_BADGE.pending_acceptance!;
                  const isBusy = busyOrderId === order.id;
                  const canRetry = order.sync_status === "insufficient_stock" || order.sync_status === "failed";
                  const canRejectKk =
                    order.channel_key === "kuantokusta" &&
                    (order.sync_status === "insufficient_stock" || order.sync_status === "pending_acceptance");
                  return (
                    <tr key={order.id} className="hover:bg-muted/30">
                      <td className="py-3 pr-3 font-semibold capitalize text-foreground">{order.channel_key}</td>
                      <td className="py-3 pr-3 font-mono text-[11px] text-foreground whitespace-nowrap">
                        <div>{order.external_order_id}</div>
                        <div className="text-[10px] text-muted-foreground">{formatDate(order.updated_at)}</div>
                      </td>
                      <td className="py-3 pr-3 max-w-[280px]">
                        <div className="truncate font-medium text-foreground">{order.product_title || "—"}</div>
                        <div className="truncate text-[11px] text-muted-foreground" title={order.last_error || order.customer_name || ""}>
                          {order.last_error || order.customer_name || "—"}
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-right font-mono font-semibold text-foreground whitespace-nowrap">
                        {Number(order.total_price || 0).toFixed(2)} {order.currency}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                          {order.sync_status === "insufficient_stock" && <AlertTriangle className="h-3 w-3" />}
                          {order.sync_status === "woo_synced" && <CheckCircle2 className="h-3 w-3" />}
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px] whitespace-nowrap">
                        {order.woo_order_id ? (
                          cleanWooOrigin ? (
                            <a
                              href={`${cleanWooOrigin}/wp-admin/post.php?post=${order.woo_order_id}&action=edit`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                            >
                              <span>#{order.woo_order_id}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span>#{order.woo_order_id}</span>
                          )
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        {canManage && (canRetry || canRejectKk) ? (
                          <div className="inline-flex items-center gap-2.5">
                            {canRetry && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onRetryOrder(order.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline disabled:opacity-40 cursor-pointer"
                              >
                                <RotateCw className={`h-3 w-3 ${isBusy ? "animate-spin" : ""}`} />
                                <span>Reintentar</span>
                              </button>
                            )}
                            {canRejectKk && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onRejectKuantoKustaOrder(order)}
                                className="text-[11px] font-semibold text-red-600 dark:text-red-400 hover:underline disabled:opacity-40 cursor-pointer"
                              >
                                Rechazar en KK
                              </button>
                            )}
                            {order.sync_status === "insufficient_stock" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onMarkResolved(order.id)}
                                className="text-[11px] font-medium text-muted-foreground hover:text-foreground hover:underline disabled:opacity-40 cursor-pointer"
                              >
                                Resolver
                              </button>
                            )}
                          </div>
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

      <ActiveReservationsPanel
        reservations={reservations}
        canManage={canManage}
        busyReservationId={busyReservationId}
        onReleaseReservation={onReleaseReservation}
      />
    </div>
  );
}
