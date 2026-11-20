"use client";

import { useMemo } from "react";
import { formatEur } from "@/lib/format";
import type {
  AttributionCrossFlowRow,
  EnrichedAttributionRow,
} from "@/lib/metrics/orderMetrics";

interface AttributionCrossFlowMatrixProps {
  crossFlow: AttributionCrossFlowRow[];
  rows: EnrichedAttributionRow[];
}

export function AttributionCrossFlowMatrix({
  crossFlow,
  rows,
}: AttributionCrossFlowMatrixProps) {
  // Extract distinct platforms in order of volume
  const platforms = useMemo(() => {
    const list = rows
      .filter((r) => r.firstTouchOrders > 0 || r.lastTouchOrders > 0)
      .map((r) => r.platform);
    return Array.from(new Set(list));
  }, [rows]);

  // Lookup map: `${fromPlatform}__${toPlatform}` -> { orders, revenue }
  const flowMap = useMemo(() => {
    const map = new Map<string, { orders: number; revenue: number }>();
    for (const item of crossFlow) {
      const key = `${item.fromPlatform.toLowerCase()}__${item.toPlatform.toLowerCase()}`;
      const existing = map.get(key) ?? { orders: 0, revenue: 0 };
      existing.orders += item.orders;
      existing.revenue += item.revenue;
      map.set(key, existing);
    }
    return map;
  }, [crossFlow]);

  const maxCellOrders = useMemo(() => {
    return Math.max(...crossFlow.map((cf) => cf.orders), 1);
  }, [crossFlow]);

  if (platforms.length === 0 || crossFlow.length === 0) {
    return (
      <div className="py-8 text-center text-xs text-muted-foreground">
        No hay datos suficientes de cruce entre canales para este periodo.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="text-[11px] text-muted-foreground flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2">
        <span>
          Matriz de transición: <strong>Eje vertical</strong> = Por dónde entra · <strong>Eje horizontal</strong> = Desde dónde compra
        </span>
        <span className="font-mono text-[10px]">
          Recuadro verde = Cierra en el mismo canal de entrada
        </span>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Matriz de recorrido de atribución"
        className="table-scroll max-h-[380px] overflow-x-auto rounded-lg border border-border bg-card p-2"
      >
        <table className="w-full border-separate border-spacing-1 text-center text-xs">
          <thead>
            <tr>
              <th
                scope="col"
                className="text-left font-semibold text-muted-foreground px-2 py-1 text-[11px] min-w-[130px]"
              >
                Canal de Entrada
              </th>
              {platforms.map((col) => (
                <th
                  key={col}
                  scope="col"
                  className="font-medium text-muted-foreground px-2 py-1 text-[10px] min-w-[65px] max-w-[90px] truncate"
                  title={col}
                >
                  {col}
                </th>
              ))}
              <th
                scope="col"
                className="font-semibold text-muted-foreground px-2 py-1 text-[10px] min-w-[80px]"
              >
                Mismo canal
              </th>
            </tr>
          </thead>
          <tbody>
            {platforms.map((fromPlat) => {
              // Calculate row total orders
              let rowTotalOrders = 0;
              let sameChannelOrders = 0;

              for (const toPlat of platforms) {
                const key = `${fromPlat.toLowerCase()}__${toPlat.toLowerCase()}`;
                const data = flowMap.get(key);
                if (data) {
                  rowTotalOrders += data.orders;
                  if (fromPlat.toLowerCase() === toPlat.toLowerCase()) {
                    sameChannelOrders += data.orders;
                  }
                }
              }

              const retentionRatePct =
                rowTotalOrders > 0
                  ? (sameChannelOrders / rowTotalOrders) * 100
                  : 0;

              return (
                <tr key={fromPlat}>
                  <th
                    scope="row"
                    className="text-left font-semibold text-foreground px-2 py-1 text-xs truncate max-w-[140px]"
                    title={fromPlat}
                  >
                    <div className="flex flex-col">
                      <span className="truncate">{fromPlat}</span>
                      <span className="text-[10px] font-normal text-muted-foreground font-mono">
                        {rowTotalOrders} pedidos
                      </span>
                    </div>
                  </th>

                  {platforms.map((toPlat) => {
                    const isSame =
                      fromPlat.toLowerCase() === toPlat.toLowerCase();
                    const key = `${fromPlat.toLowerCase()}__${toPlat.toLowerCase()}`;
                    const cell = flowMap.get(key);
                    const orders = cell?.orders ?? 0;
                    const revenue = cell?.revenue ?? 0;

                    // Compute background intensity
                    const intensity = orders > 0 ? Math.min(Math.round((orders / maxCellOrders) * 100), 100) : 0;

                    return (
                      <td
                        key={toPlat}
                        className={`h-9 rounded-md font-mono text-[11px] font-medium transition-transform hover:scale-105 select-none ${
                          isSame
                            ? "border border-emerald-500/50"
                            : ""
                        }`}
                        style={{
                          backgroundColor:
                            orders === 0
                              ? "transparent"
                              : isSame
                              ? `rgba(16, 185, 129, ${Math.max(intensity / 100, 0.15)})`
                              : `rgba(99, 102, 241, ${Math.max(intensity / 100, 0.12)})`,
                          color: intensity > 60 ? "#ffffff" : "inherit",
                        }}
                        title={`${fromPlat} → ${toPlat}: ${orders} pedidos (${formatEur(revenue, true)})`}
                      >
                        {orders > 0 ? (
                          <div className="flex flex-col items-center justify-center">
                            <span>{orders}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground/30">·</span>
                        )}
                      </td>
                    );
                  })}

                  <td className="px-2 py-1 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {rowTotalOrders > 0 ? `${retentionRatePct.toFixed(0)}%` : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
