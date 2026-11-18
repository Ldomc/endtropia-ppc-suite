import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Minus,
  Receipt,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { formatEur } from "@/lib/format";
import type { OrdersKpiSummary } from "@/lib/metrics/orderMetrics";
import type { PeriodComparison } from "@/types/domain";

interface KpiSummaryCardsProps {
  kpi: OrdersKpiSummary;
  comparison?: PeriodComparison;
}

function GrowthPill({
  value,
  unit = "%",
}: {
  value: number | null | undefined;
  unit?: string;
}) {
  if (value === null || value === undefined) return null;

  const isPositive = value > 0;
  const isNeutral = value === 0;

  const colorClass = isNeutral
    ? "bg-muted text-muted-foreground border-border"
    : isPositive
    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
    : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20";

  const Icon = isNeutral ? Minus : isPositive ? TrendingUp : TrendingDown;
  const prefix = isPositive ? "+" : "";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-mono font-medium border ${colorClass}`}
      title={`${prefix}${value}${unit} vs periodo anterior`}
    >
      <Icon className="h-2.5 w-2.5" />
      <span>{prefix}{value}{unit} vs ant.</span>
    </span>
  );
}

export function KpiSummaryCards({ kpi, comparison }: KpiSummaryCardsProps) {
  return (
    <section
      aria-label="Indicadores clave de pedidos"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* 1. Facturación Cobrada */}
      <div className="group relative overflow-hidden rounded-2xl border border-border/80 bg-muted/40 dark:bg-slate-900/30 p-1.5 shadow-sm dark:shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/40 hover:shadow-emerald-500/5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-emerald-500/10 blur-xl transition-all duration-500 group-hover:bg-emerald-500/20" />
        <div className="relative rounded-xl border border-border/60 bg-card p-4 shadow-sm dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium uppercase tracking-wider text-[11px] text-muted-foreground">
              Facturación Cobrada
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {formatEur(kpi.paidRevenue, true)}
            </p>
            <GrowthPill value={comparison?.revenueGrowthPct} />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="font-medium">{kpi.paidOrders} pedidos</span>
              <span className="text-muted-foreground">
                (cobrados)
              </span>
            </div>
            {comparison?.paidOrdersGrowthPct !== null && comparison?.paidOrdersGrowthPct !== undefined ? (
              <span className="text-[10px] font-mono text-muted-foreground">
                {comparison.paidOrdersGrowthPct > 0 ? "+" : ""}{comparison.paidOrdersGrowthPct}% ped.
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* 2. Tasa de Cierre Real */}
      <div className="group relative overflow-hidden rounded-2xl border border-border/80 bg-muted/40 dark:bg-slate-900/30 p-1.5 shadow-sm dark:shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-indigo-500/40 hover:shadow-indigo-500/5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500/10 blur-xl transition-all duration-500 group-hover:bg-indigo-500/20" />
        <div className="relative rounded-xl border border-border/60 bg-card p-4 shadow-sm dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium uppercase tracking-wider text-[11px] text-muted-foreground">
              Tasa de Cierre Real
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {kpi.closeRatePct.toFixed(1)}%
            </p>
            <GrowthPill value={comparison?.closeRateDiffPp} unit=" pp" />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              <strong className="text-foreground">{kpi.paidOrders}</strong> de {kpi.totalOrders}
            </span>
            <span className="text-amber-600 dark:text-amber-400 font-mono text-[11px]">
              {kpi.pendingOrders} pend.
            </span>
          </div>
        </div>
      </div>

      {/* 3. Ticket Medio (AOV) */}
      <div className="group relative overflow-hidden rounded-2xl border border-border/80 bg-muted/40 dark:bg-slate-900/30 p-1.5 shadow-sm dark:shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-sky-500/40 hover:shadow-sky-500/5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-sky-500/10 blur-xl transition-all duration-500 group-hover:bg-sky-500/20" />
        <div className="relative rounded-xl border border-border/60 bg-card p-4 shadow-sm dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium uppercase tracking-wider text-[11px] text-muted-foreground">
              Ticket Medio (AOV)
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              <Receipt className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {formatEur(kpi.aov)}
            </p>
            <GrowthPill value={comparison?.aovGrowthPct} />
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3 w-3 text-sky-500" />
            <span>Ventana media:</span>
            <strong className="text-foreground">{kpi.avgDaysToPurchase} días</strong>
          </div>
        </div>
      </div>

      {/* 4. Capital No Cobrado */}
      <div className="group relative overflow-hidden rounded-2xl border border-border/80 bg-muted/40 dark:bg-slate-900/30 p-1.5 shadow-sm dark:shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-amber-500/40 hover:shadow-amber-500/5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-amber-500/10 blur-xl transition-all duration-500 group-hover:bg-amber-500/20" />
        <div className="relative rounded-xl border border-border/60 bg-card p-4 shadow-sm dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium uppercase tracking-wider text-[11px] text-muted-foreground">
              Capital No Cobrado
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight tabular-nums text-amber-600 dark:text-amber-300">
            {formatEur(kpi.failedRevenue, true)}
          </p>
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowUpRight className="h-3.5 w-3.5 text-rose-500" />
            <span>
              <strong className="text-foreground">{kpi.failedOrders}</strong> caídos o cancelados
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
