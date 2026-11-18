import { AlertTriangle, CheckCircle2, Receipt, TrendingUp } from "lucide-react";
import { formatEur } from "@/lib/format";
import type { OrdersKpiSummary } from "@/lib/metrics/orderMetrics";

interface KpiSummaryCardsProps {
  kpi: OrdersKpiSummary;
}

export function KpiSummaryCards({ kpi }: KpiSummaryCardsProps) {
  return (
    <section
      aria-label="Indicadores clave de pedidos"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <article className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Facturación Cobrada</span>
          <TrendingUp className="h-4 w-4 text-emerald-400" />
        </div>
        <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">
          {formatEur(kpi.paidRevenue, true)}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {kpi.paidOrders} compras (processing + completed)
        </p>
      </article>

      <article className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Tasa de Cierre Real</span>
          <CheckCircle2 className="h-4 w-4 text-indigo-400" />
        </div>
        <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">
          {kpi.closeRatePct.toFixed(1)}%
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {kpi.paidOrders} de {kpi.totalOrders} intentos · {kpi.pendingOrders} pendientes
        </p>
      </article>

      <article className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Ticket Medio (AOV)</span>
          <Receipt className="h-4 w-4 text-sky-400" />
        </div>
        <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">
          {formatEur(kpi.aov)}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Ventana media de compra: {kpi.avgDaysToPurchase} días
        </p>
      </article>

      <article className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Capital No Cobrado</span>
          <AlertTriangle className="h-4 w-4 text-amber-400" />
        </div>
        <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-amber-300">
          {formatEur(kpi.failedRevenue, true)}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {kpi.failedOrders} fallidos, cancelados o reembolsados
        </p>
      </article>
    </section>
  );
}
