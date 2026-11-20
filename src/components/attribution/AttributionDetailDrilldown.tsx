"use client";

import { useState } from "react";
import { ExternalLink, Layers, ShoppingCart, LogIn } from "lucide-react";
import { formatEur } from "@/lib/format";
import type { PlatformDetailItem } from "@/lib/metrics/orderMetrics";

interface AttributionDetailDrilldownProps {
  firstDetails?: PlatformDetailItem[];
  lastDetails?: PlatformDetailItem[];
  platformName: string;
  onSelectOrder?: (wooOrderId: number) => void;
}

export function AttributionDetailDrilldown({
  firstDetails = [],
  lastDetails = [],
  platformName,
  onSelectOrder,
}: AttributionDetailDrilldownProps) {
  const [activeTab, setActiveTab] = useState<"last" | "first">("last");

  const currentDetails = activeTab === "last" ? lastDetails : firstDetails;

  return (
    <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-3 shadow-inner text-xs">
      {/* Sub-header with perspective toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
        <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
          <Layers className="h-3.5 w-3.5 text-indigo-500" />
          <span>
            Desglose interno de <strong>{platformName}</strong>
          </span>
        </div>

        <div className="inline-flex items-center rounded-lg border border-border bg-card p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setActiveTab("last")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-all ${
              activeTab === "last"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShoppingCart className="h-3 w-3" />
            <span>En Compras ({lastDetails.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("first")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-all ${
              activeTab === "first"
                ? "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LogIn className="h-3 w-3" />
            <span>En Entradas ({firstDetails.length})</span>
          </button>
        </div>
      </div>

      {/* Details List */}
      {currentDetails.length === 0 ? (
        <p className="py-3 text-center text-muted-foreground text-[11px]">
          No se registraron sub-detalles en esta perspectiva.
        </p>
      ) : (
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {currentDetails.map((item, idx) => {
            const visibleOrderIds = item.orderIds.slice(0, 6);
            const remainingCount = item.orderIds.length - visibleOrderIds.length;

            return (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-border/50 bg-card p-2.5 transition-colors hover:border-border"
              >
                {/* Detail title & volume */}
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground truncate max-w-[320px]">
                      {item.detail}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground font-mono">
                    <strong className="text-foreground">{item.orders}</strong> ped. ·{" "}
                    <strong className="text-foreground">{formatEur(item.revenue, true)}</strong>
                  </div>
                </div>

                {/* Woo Order ID Pills */}
                {item.orderIds.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1 sm:justify-end">
                    <span className="text-[10px] text-muted-foreground mr-1">Pedidos:</span>
                    {visibleOrderIds.map((wooId) => (
                      <button
                        key={wooId}
                        type="button"
                        onClick={() => onSelectOrder?.(wooId)}
                        className="inline-flex items-center gap-0.5 rounded border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-foreground hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shadow-2xs"
                        title={`Ver expediente forense del pedido #${wooId}`}
                      >
                        <span>#{wooId}</span>
                        <ExternalLink className="h-2 w-2 opacity-60" />
                      </button>
                    ))}
                    {remainingCount > 0 ? (
                      <span className="text-[10px] text-muted-foreground font-mono pl-1">
                        +{remainingCount} más
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
