import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Receipt,
  TrendingUp,
} from "lucide-react";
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
      {/* 1. Facturación Cobrada */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/30 p-1.5 shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/30 hover:shadow-emerald-500/5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-emerald-500/10 blur-xl transition-all duration-500 group-hover:bg-emerald-500/20" />
        <div className="relative rounded-xl border border-white/[0.04] bg-slate-950/75 p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium uppercase tracking-wider text-[11px] text-slate-400">
              Facturación Cobrada
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight tabular-nums text-white">
            {formatEur(kpi.paidRevenue, true)}
          </p>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400/90">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="font-medium">{kpi.paidOrders} pedidos</span>
            <span className="text-slate-500">
              (processing + completed)
            </span>
          </div>
        </div>
      </div>

      {/* 2. Tasa de Cierre Real */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/30 p-1.5 shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-indigo-500/30 hover:shadow-indigo-500/5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500/10 blur-xl transition-all duration-500 group-hover:bg-indigo-500/20" />
        <div className="relative rounded-xl border border-white/[0.04] bg-slate-950/75 p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium uppercase tracking-wider text-[11px] text-slate-400">
              Tasa de Cierre Real
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight tabular-nums text-white">
            {kpi.closeRatePct.toFixed(1)}%
          </p>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>
              <strong className="text-slate-200">{kpi.paidOrders}</strong> de {kpi.totalOrders}
            </span>
            <span className="text-amber-400/90 font-mono text-[11px]">
              {kpi.pendingOrders} pend.
            </span>
          </div>
        </div>
      </div>

      {/* 3. Ticket Medio (AOV) */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/30 p-1.5 shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-sky-500/30 hover:shadow-sky-500/5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-sky-500/10 blur-xl transition-all duration-500 group-hover:bg-sky-500/20" />
        <div className="relative rounded-xl border border-white/[0.04] bg-slate-950/75 p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium uppercase tracking-wider text-[11px] text-slate-400">
              Ticket Medio (AOV)
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Receipt className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight tabular-nums text-white">
            {formatEur(kpi.aov)}
          </p>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
            <Clock className="h-3 w-3 text-sky-400" />
            <span>Ventana media:</span>
            <strong className="text-slate-200">{kpi.avgDaysToPurchase} días</strong>
          </div>
        </div>
      </div>

      {/* 4. Capital No Cobrado */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/30 p-1.5 shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-amber-500/30 hover:shadow-amber-500/5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-amber-500/10 blur-xl transition-all duration-500 group-hover:bg-amber-500/20" />
        <div className="relative rounded-xl border border-white/[0.04] bg-slate-950/75 p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium uppercase tracking-wider text-[11px] text-slate-400">
              Capital No Cobrado
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight tabular-nums text-amber-300">
            {formatEur(kpi.failedRevenue, true)}
          </p>
          <div className="mt-2 flex items-center gap-1 text-xs text-slate-400">
            <ArrowUpRight className="h-3.5 w-3.5 text-rose-400" />
            <span>
              <strong className="text-slate-300">{kpi.failedOrders}</strong> caídos o cancelados
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
