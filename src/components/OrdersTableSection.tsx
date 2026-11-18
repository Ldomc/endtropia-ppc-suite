"use client";

import { useEffect, useRef, useState } from "react";
import { Search, ShoppingBag, X } from "lucide-react";
import { OrdersTableRow } from "@/components/OrdersTableRow";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FraudRadarSummary } from "@/lib/fraud/fraudRadar";
import type { OrderRecord, PeriodKey } from "@/types/domain";

interface OrdersTableSectionProps {
  storeId: string;
  period: PeriodKey;
  initialOrders: OrderRecord[];
  initialTotal: number;
  platforms: string[];
  incidentFilter?: { label: string; orderIds: number[] } | null;
  fraudRadar?: FraudRadarSummary;
  onClearIncidentFilter?: () => void;
  onOpenForensic?: (orderRowId: number) => void;
}

type StatusFilter = "all" | "paid" | "failed" | "pending";
const PAGE_SIZE = 25;

export function OrdersTableSection({
  storeId,
  period,
  initialOrders,
  initialTotal,
  platforms,
  incidentFilter,
  fraudRadar,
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
        const json = (await res.json()) as {
          orders: OrderRecord[];
          total: number;
        };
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
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-4">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-border/70 pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <ShoppingBag className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="orders-table-heading"
              className="text-sm font-semibold text-foreground flex items-center gap-2"
            >
              <span>Registro de Pedidos WooCommerce</span>
              <Badge variant="secondary" className="font-mono text-[10px]">
                {total}
              </Badge>
            </h2>
            <p className="text-xs text-muted-foreground">
              Auditoría unificada de compras, estado de cobro y pasarelas de pago
            </p>
          </div>
          {loading ? (
            <Badge variant="outline" className="text-[10px] animate-pulse">
              Actualizando...
            </Badge>
          ) : null}

          {incidentFilter ? (
            <Badge
              variant="destructive"
              className="gap-1.5 py-1 text-xs"
            >
              <span>{incidentFilter.label}</span>
              <button
                type="button"
                onClick={onClearIncidentFilter}
                aria-label="Quitar filtro de alerta"
                className="rounded-full hover:bg-rose-500/20 p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              aria-label="Buscar pedido, cliente o ciudad"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Nº pedido, cliente, ciudad..."
              className="h-9 rounded-lg border border-input bg-background py-1.5 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 w-48 sm:w-56"
            />
          </div>

          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs text-foreground focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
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
            className="h-9 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs text-foreground focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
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
        <p className="py-12 text-center text-xs text-muted-foreground">
          No hay pedidos que coincidan con los filtros actuales.
        </p>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="orders-table-heading"
          className="table-scroll max-h-[520px] rounded-lg border border-border bg-card"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-xs">
            <caption className="sr-only">
              Listado paginado de pedidos WooCommerce con acceso a auditoría forense y rescate comercial
            </caption>
            <thead className="sticky top-0 z-10 bg-muted/90 backdrop-blur-sm text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="border-b border-border px-3.5 py-2.5">Pedido</th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5">Fecha</th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5">Estado</th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5">Cliente / Ciudad</th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5">Trust Score</th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5">Pasarela</th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">Importe</th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">Forense</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {orders.map((order) => (
                <OrdersTableRow
                  key={order.id}
                  order={order}
                  fraudRadar={fraudRadar}
                  onOpenForensic={onOpenForensic}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs text-muted-foreground">
          <span className="font-mono text-[11px]">
            Página <strong className="text-foreground">{page}</strong> de {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="text-xs h-8 px-3"
            >
              Anterior
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="text-xs h-8 px-3"
            >
              Siguiente
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
