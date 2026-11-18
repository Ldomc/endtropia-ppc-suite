"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Shield, ShoppingBag, X } from "lucide-react";
import { formatDateTime, formatEur } from "@/lib/format";
import { FAILED_ORDER_STATUSES, PAID_ORDER_STATUSES } from "@/lib/metrics/commissions";
import type { OrderRecord, PeriodKey } from "@/types/domain";

interface OrdersTableSectionProps {
  storeId: string;
  period: PeriodKey;
  initialOrders: OrderRecord[];
  initialTotal: number;
  platforms: string[];
  incidentFilter?: { label: string; orderIds: number[] } | null;
  onClearIncidentFilter?: () => void;
  onOpenForensic?: (orderRowId: number) => void;
}

type StatusFilter = "all" | "paid" | "failed" | "pending";
const PAGE_SIZE = 25;

function statusBadgeClass(status: string): string {
  const s = status.toLowerCase();
  if (PAID_ORDER_STATUSES.has(s)) {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  }
  if (FAILED_ORDER_STATUSES.has(s)) {
    return "border-rose-500/30 bg-rose-500/10 text-rose-300";
  }
  return "border-amber-500/30 bg-amber-500/10 text-amber-300";
}

export function OrdersTableSection({
  storeId,
  period,
  initialOrders,
  initialTotal,
  platforms,
  incidentFilter,
  onClearIncidentFilter,
  onOpenForensic,
}: OrdersTableSectionProps) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [total, setTotal] = useState(initialTotal);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const isFirstMount = useRef(true);
  const incidentKey = incidentFilter?.orderIds.join(",") ?? "";

  useEffect(() => {
    setOrders(initialOrders);
    setTotal(initialTotal);
    setStatusFilter("all");
    setPlatformFilter("all");
    setQuery("");
    setPage(1);
    isFirstMount.current = true;
  }, [storeId, period, initialOrders, initialTotal]);

  useEffect(() => {
    if (incidentKey) setPage(1);
  }, [incidentKey]);

  useEffect(() => {
    if (isFirstMount.current && !incidentKey) {
      isFirstMount.current = false;
      return;
    }
    isFirstMount.current = false;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          store_id: storeId,
          period,
          status: statusFilter,
          platform: platformFilter,
          page: String(page),
          page_size: String(PAGE_SIZE),
        });
        if (query.trim()) params.set("q", query.trim());
        if (incidentKey) params.set("order_ids", incidentKey);

        const res = await fetch(`/api/orders?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = (await res.json()) as { orders: OrderRecord[]; total: number };
        setOrders(json.orders);
        setTotal(json.total);
      } catch (err) {
        if ((err as Error).name !== "AbortError") setOrders([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, query ? 250 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [storeId, period, statusFilter, platformFilter, query, page, incidentKey]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-4">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-indigo-400" />
          <h2 id="orders-table-heading" className="text-sm font-semibold text-white">
            Registro de Pedidos WooCommerce ({total})
          </h2>
          {loading ? <span className="text-xs text-slate-400">Cargando...</span> : null}
          {incidentFilter ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-0.5 text-[11px] text-rose-200">
              {incidentFilter.label}
              <button
                type="button"
                onClick={onClearIncidentFilter}
                aria-label="Quitar filtro de alerta"
                className="rounded-full p-0.5 hover:bg-rose-500/20"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              aria-label="Buscar pedido, cliente o ciudad"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Nº pedido, cliente, ciudad..."
              className="rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter);
              setPage(1);
            }}
            className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">Todos los estados</option>
            <option value="paid">Cobrados (processing/completed)</option>
            <option value="failed">Fallidos / Cancelados</option>
            <option value="pending">Pendientes / En espera</option>
          </select>

          <select
            aria-label="Filtrar por plataforma"
            value={platformFilter}
            onChange={(e) => {
              setPlatformFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">Todas las plataformas</option>
            {platforms.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </header>

      {orders.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">
          No hay pedidos que coincidan con los filtros actuales.
        </p>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="orders-table-heading"
          className="table-scroll max-h-[520px]"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-xs">
            <caption className="sr-only">
              Listado paginado de pedidos WooCommerce con acceso a auditoría forense y rescate comercial
            </caption>
            <thead className="sticky top-0 z-10 bg-slate-950 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">Pedido</th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">Fecha</th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">Estado</th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">Cliente / Ciudad</th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">First → Last</th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">Pasarela</th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">Importe</th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">Forense</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-800/30">
                  <th scope="row" className="whitespace-nowrap px-3 py-2.5 font-mono font-medium text-white">
                    #{order.woo_order_id}
                  </th>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-400">
                    {formatDateTime(order.ordered_at)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusBadgeClass(order.status)}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="max-w-[180px] truncate text-slate-200">
                      {order.customer_name || order.customer_email || "Invitado"}
                    </div>
                    {order.customer_city ? (
                      <div className="text-[11px] text-slate-500">{order.customer_city}</div>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-300">
                    <span>{order.first_platform}</span>
                    {order.last_platform && order.last_platform !== order.first_platform ? (
                      <span className="text-slate-500"> → {order.last_platform}</span>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-400">
                    {order.payment_method_title || order.payment_method || "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-medium tabular-nums text-white">
                    {formatEur(order.revenue)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenForensic?.(order.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-200 hover:border-indigo-500 hover:text-white"
                    >
                      <Shield className="h-3 w-3 text-indigo-400" />
                      Auditar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
          <span>Página {page} de {totalPages}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-800 px-2.5 py-1 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-800 px-2.5 py-1 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
            >
              Siguiente
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
