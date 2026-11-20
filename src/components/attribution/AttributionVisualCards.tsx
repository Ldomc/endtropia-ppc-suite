"use client";

import { useState } from "react";
import { AlertCircle, ChevronDown, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatEur } from "@/lib/format";
import type { EnrichedAttributionRow } from "@/lib/metrics/orderMetrics";
import { AttributionDetailDrilldown } from "./AttributionDetailDrilldown";

interface AttributionVisualCardsProps {
  rows: EnrichedAttributionRow[];
  onSelectOrder?: (wooOrderId: number) => void;
}

export function AttributionVisualCards({
  rows,
  onSelectOrder,
}: AttributionVisualCardsProps) {
  const [expandedPlatform, setExpandedPlatform] = useState<string | null>(null);

  const maxRevenue = Math.max(
    ...rows.map((r) => Math.max(r.firstTouchRevenue, r.lastTouchRevenue)),
    1
  );

  return (
    <div className="space-y-2">
      {/* Legend header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 py-1 text-[11px] text-muted-foreground border-b border-border/40 pb-2">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
            <span>Por dónde entra (First-Touch)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            <span>Desde dónde compra (Last-Touch)</span>
          </span>
        </div>
        <span className="text-[10px] font-mono">
          Barras proporcionales sobre el mayor canal ({formatEur(maxRevenue, true)})
        </span>
      </div>

      {/* Channel Rows */}
      <div className="divide-y divide-border/60">
        {rows.map((row) => {
          const isLowData = row.role === "low_data";
          const isExpanded = expandedPlatform === row.platform;
          const firstWidthPct = Math.max((row.firstTouchRevenue / maxRevenue) * 100, 2);
          const lastWidthPct = Math.max((row.lastTouchRevenue / maxRevenue) * 100, 2);

          const hasDetails =
            (row.firstDetails && row.firstDetails.length > 0) ||
            (row.lastDetails && row.lastDetails.length > 0);
          const detailCount = Math.max(
            row.firstDetails?.length ?? 0,
            row.lastDetails?.length ?? 0
          );

          return (
            <div key={row.platform} className="py-2">
              <div
                className={`grid grid-cols-1 md:grid-cols-[220px_1fr_150px] gap-3 items-center py-2.5 transition-colors hover:bg-muted/20 px-1 rounded-lg ${
                  isLowData ? "opacity-60" : ""
                }`}
              >
                {/* 1. Platform Info & Role */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {hasDetails ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPlatform(isExpanded ? null : row.platform)
                        }
                        className="inline-flex items-center gap-1 font-semibold text-xs text-foreground hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-left"
                        title={isExpanded ? "Ocultar sub-detalles" : "Ver sub-detalles y pedidos"}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        )}
                        <span>{row.platform}</span>
                      </button>
                    ) : (
                      <h4 className="font-semibold text-xs text-foreground">
                        {row.platform}
                      </h4>
                    )}
                    <RoleBadge role={row.role} label={row.roleLabel} />
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {row.isFinancingSuspect ? (
                      <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
                        <AlertCircle className="h-2.5 w-2.5 shrink-0" />
                        <span>Retorno financiera</span>
                      </span>
                    ) : null}

                    {hasDetails ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPlatform(isExpanded ? null : row.platform)
                        }
                        className="text-[10px] text-indigo-500 hover:underline font-mono"
                      >
                        {isExpanded ? "Cerrar desglose" : `${detailCount} detalles`}
                      </button>
                    ) : null}
                  </div>

                  {row.assistedOrders > 0 ? (
                    <p className="text-[10px] text-muted-foreground font-mono">
                      {row.assistedOrders} asistidas ({row.assistedRatePct.toFixed(0)}%)
                    </p>
                  ) : null}
                </div>

                {/* 2. Visual Comparative Dual Bars */}
                <div className="space-y-1.5 py-1">
                  {/* First-Touch Bar (Indigo) */}
                  <div className="flex items-center gap-2 text-[11px]">
                    <div className="flex-1 h-3 rounded-full bg-muted/60 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${firstWidthPct}%` }}
                      />
                    </div>
                    <span className="w-40 shrink-0 text-right font-mono text-[11px] tabular-nums text-foreground/90">
                      <strong className="text-foreground">{formatEur(row.firstTouchRevenue, true)}</strong>{" "}
                      <span className="text-muted-foreground text-[10px]">· {row.firstTouchOrders} ped.</span>
                    </span>
                  </div>

                  {/* Last-Touch Bar (Emerald) */}
                  <div className="flex items-center gap-2 text-[11px]">
                    <div className="flex-1 h-3 rounded-full bg-muted/60 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${lastWidthPct}%` }}
                      />
                    </div>
                    <span className="w-40 shrink-0 text-right font-mono text-[11px] tabular-nums text-foreground/90">
                      <strong className="text-foreground">{formatEur(row.lastTouchRevenue, true)}</strong>{" "}
                      <span className="text-muted-foreground text-[10px]">· {row.lastTouchOrders} ped.</span>
                    </span>
                  </div>
                </div>

                {/* 3. Net Contribution Delta */}
                <div className="text-left md:text-right space-y-0.5">
                  <div
                    className={`text-xs font-semibold font-mono tabular-nums ${
                      row.netRevenueDelta > 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : row.netRevenueDelta < 0
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-muted-foreground"
                    }`}
                  >
                    {row.netRevenueDelta > 0
                      ? `▲ +${formatEur(row.netRevenueDelta, true)}`
                      : row.netRevenueDelta < 0
                      ? `▼ −${formatEur(Math.abs(row.netRevenueDelta), true)}`
                      : "0 €"}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono">
                    {row.netRevenueDelta === 0
                      ? "sin cambio"
                      : `${Math.abs(row.netRevenueDeltaPct).toFixed(1)}% aportación neta`}
                  </div>
                </div>
              </div>

              {/* Sub-Details Drilldown Panel */}
              {isExpanded ? (
                <div className="mt-2 pl-2 sm:pl-4">
                  <AttributionDetailDrilldown
                    firstDetails={row.firstDetails}
                    lastDetails={row.lastDetails}
                    platformName={row.platform}
                    onSelectOrder={onSelectOrder}
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RoleBadge({ role, label }: { role: string; label: string }) {
  if (role === "originator") {
    return (
      <Badge
        variant="outline"
        className="text-[10px] px-1.5 py-0 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30 font-medium"
      >
        {label}
      </Badge>
    );
  }
  if (role === "closer") {
    return (
      <Badge
        variant="outline"
        className="text-[10px] px-1.5 py-0 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-medium"
      >
        {label}
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="text-[10px] px-1.5 py-0 bg-muted/60 text-muted-foreground border-border font-medium"
    >
      {label}
    </Badge>
  );
}
