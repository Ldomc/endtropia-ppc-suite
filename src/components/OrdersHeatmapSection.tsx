"use client";

import { useMemo } from "react";
import { BarChart3, CalendarDays, Clock, Eye, EyeOff, Flame, Layers, Sparkles } from "lucide-react";
import { OrdersDailyCalendar } from "@/components/OrdersDailyCalendar";
import { TimingBandsView } from "@/components/timing/TimingBandsView";
import { TimingPatternView } from "@/components/timing/TimingPatternView";
import { TimingWeeksView } from "@/components/timing/TimingWeeksView";
import { UnifiedTimingChart } from "@/components/timing/UnifiedTimingChart";
import { Button } from "@/components/ui/button";
import { formatEur } from "@/lib/format";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import {
  generateTimingExecutiveReport,
  type TimingInsightTab,
} from "@/lib/metrics/timingExecutive";
import { computeTimingAnalytics } from "@/lib/metrics/timingInsights";
import type { DailyMetricRow, HeatmapCell } from "@/types/domain";

interface OrdersHeatmapSectionProps {
  heatmap: HeatmapCell[];
  daily?: DailyMetricRow[];
}

export function OrdersHeatmapSection({
  heatmap,
  daily = [],
}: OrdersHeatmapSectionProps) {
  const [activeTab, setActiveTab] = usePersistentState<TimingInsightTab>(
    "et_timing_active_tab",
    "res"
  );
  const [showRecommendation, setShowRecommendation] =
    usePersistentState<boolean>("et_rec_timing_visible", true);

  const summary = useMemo(
    () => computeTimingAnalytics(heatmap, daily),
    [heatmap, daily]
  );

  const report = useMemo(
    () => generateTimingExecutiveReport(summary, activeTab),
    [summary, activeTab]
  );

  const maxDailyOrders = useMemo(
    () => Math.max(...daily.map((d) => d.paidOrders), 1),
    [daily]
  );

  const tabsConfig: { id: TimingInsightTab; label: string; icon: typeof BarChart3 }[] = [
    { id: "res", label: "Resumen", icon: Sparkles },
    { id: "sem", label: "Semanas", icon: BarChart3 },
    { id: "fra", label: "Franjas", icon: Layers },
    { id: "pat", label: "Patrón 24h", icon: Clock },
    {
      id: "cal",
      label: `Calendario ${daily.length > 0 ? `(${daily.length}d)` : ""}`,
      icon: CalendarDays,
    },
  ];

  return (
    <div className="space-y-3.5">
      {/* Top Header: Navigation Tabs + Peak Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5 overflow-x-auto max-w-full">
          {tabsConfig.map((t) => {
            const Icon = t.icon;
            const isSelected = activeTab === t.id;
            return (
              <Button
                key={t.id}
                type="button"
                variant={isSelected ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab(t.id)}
                className={`h-7 px-2.5 text-xs gap-1.5 whitespace-nowrap ${
                  isSelected
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{t.label}</span>
              </Button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {summary.peakCellOrders > 0 ? (
            <div className="flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400 shadow-xs">
              <Flame className="h-3.5 w-3.5 text-amber-500 fill-amber-500/20" />
              <span>
                Pico: {summary.peakLabels.slice(0, 2).join(" y ")} · {summary.peakCellOrders} pedidos
              </span>
            </div>
          ) : null}

          {/* Toggle Recommendation Visibility */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowRecommendation((prev) => !prev)}
            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
            title={
              showRecommendation
                ? "Ocultar recomendación inteligente"
                : "Ver recomendación inteligente"
            }
            aria-label={
              showRecommendation
                ? "Ocultar recomendación inteligente"
                : "Ver recomendación inteligente"
            }
          >
            {showRecommendation ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-muted-foreground/50" />
            )}
          </Button>
        </div>
      </div>

      {/* Executive Actionable Insights Callout (.read) */}
      {showRecommendation ? (
        <div className="border-l-4 border-indigo-600 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-r-xl p-3.5 space-y-1 text-xs">
          <p className="font-semibold text-foreground leading-snug">
            {report.primary}
          </p>
          {report.secondary ? (
            <p className="text-muted-foreground leading-snug">
              {report.secondary}
            </p>
          ) : null}
          {report.decision ? (
            <p className="text-muted-foreground/90 italic pt-0.5 leading-snug">
              {report.decision}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* 4 Mini KPI Cards in Resumen View */}
      {activeTab === "res" ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
            <small className="block text-[11px] font-medium text-muted-foreground">
              Pedidos cobrados
            </small>
            <b className="font-mono text-lg font-bold text-foreground tabular-nums">
              {summary.totalOrders}
            </b>
          </div>

          <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
            <small className="block text-[11px] font-medium text-muted-foreground">
              Ingresos cobrados
            </small>
            <b className="font-mono text-lg font-bold text-foreground tabular-nums">
              {formatEur(summary.totalRevenue, true)}
            </b>
          </div>

          <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
            <small className="block text-[11px] font-medium text-muted-foreground">
              Ticket medio
            </small>
            <b className="font-mono text-lg font-bold text-foreground tabular-nums">
              {formatEur(summary.aov)}
            </b>
          </div>

          <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
            <small className="block text-[11px] font-medium text-muted-foreground">
              Pedidos al día
            </small>
            <b className="font-mono text-lg font-bold text-foreground tabular-nums">
              {summary.ordersPerDay.toFixed(1)}
            </b>
          </div>
        </div>
      ) : null}

      {/* Tab View Routing */}
      {activeTab === "res" ? (
        <UnifiedTimingChart summary={summary} />
      ) : activeTab === "sem" ? (
        <TimingWeeksView weeks={summary.weeks} />
      ) : activeTab === "fra" ? (
        <TimingBandsView summary={summary} />
      ) : activeTab === "pat" ? (
        <TimingPatternView summary={summary} />
      ) : (
        <OrdersDailyCalendar daily={daily} maxDailyOrders={maxDailyOrders} />
      )}
    </div>
  );
}
