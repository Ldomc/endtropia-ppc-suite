"use client";

import { formatEur } from "@/lib/format";
import type { GatewayMetricRow } from "@/lib/metrics/orderMetrics";

interface GatewayTableViewProps {
  gateways: GatewayMetricRow[];
}

export function GatewayTableView({ gateways }: GatewayTableViewProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Rendimiento por pasarela de pago: aprobación, rechazo, volumen y comisiones"
      className="table-scroll max-h-[380px] rounded-lg border border-border bg-card overflow-x-auto"
    >
      <table className="w-full border-separate border-spacing-0 text-left text-xs">
        <caption className="sr-only">
          Rendimiento por pasarela de pago: aprobación, rechazo, volumen y comisiones
        </caption>
        <thead className="sticky top-0 z-10 bg-muted/90 backdrop-blur-sm text-[11px] uppercase tracking-wider text-muted-foreground">
          <tr>
            <th scope="col" className="border-b border-border px-3.5 py-2.5">
              Pasarela
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Aceptados
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Pendientes
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Cancel./Fallidos
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Cobrado
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Atrapado
            </th>
            <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
              Comisión est.
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {gateways.map((gw) => (
            <tr key={gw.key} className="transition-colors hover:bg-muted/40">
              <th scope="row" className="whitespace-nowrap px-3.5 py-3 font-medium text-foreground">
                <div className="flex flex-col">
                  <span className="font-semibold">{gw.label}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {gw.totalAttempts} transacciones
                  </span>
                </div>
              </th>
              <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                  {gw.approvalRatePct.toFixed(1)}%
                </span>
                <span className="ml-1 text-[11px] text-muted-foreground">({gw.paidOrders})</span>
              </td>
              <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-medium">
                  {gw.pendingRatePct.toFixed(1)}%
                </span>
                <span className="ml-1 text-[11px] text-muted-foreground">({gw.pendingOrders})</span>
              </td>
              <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                  {gw.rejectionRatePct.toFixed(1)}%
                </span>
                <span className="ml-1 text-[11px] text-muted-foreground">({gw.failedOrders})</span>
              </td>
              <td className="px-3.5 py-3 text-right font-mono tabular-nums font-semibold text-foreground">
                {formatEur(gw.paidRevenue, true)}
              </td>
              <td className="px-3.5 py-3 text-right font-mono tabular-nums font-medium text-amber-600 dark:text-amber-300">
                {formatEur(gw.trappedRevenue, true)}
              </td>
              <td className="px-3.5 py-3 text-right font-mono tabular-nums text-muted-foreground">
                {formatEur(gw.estimatedFeesEur)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
