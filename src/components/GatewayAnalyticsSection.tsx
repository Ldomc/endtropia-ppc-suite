import { CreditCard } from "lucide-react";
import { formatEur } from "@/lib/format";
import type { GatewayMetricRow } from "@/lib/metrics/orderMetrics";

interface GatewayAnalyticsSectionProps {
  gateways: GatewayMetricRow[];
}

export function GatewayAnalyticsSection({ gateways }: GatewayAnalyticsSectionProps) {
  const totalEstimatedFees = gateways.reduce((sum, g) => sum + g.estimatedFeesEur, 0);

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <header className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-sky-400" />
          <h2 id="gateway-analytics-heading" className="text-sm font-semibold text-white">
            Analítica de Pasarelas de Pago
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-400">
          Comisiones est.: {formatEur(totalEstimatedFees)}
        </span>
      </header>

      {gateways.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-500">
          Sin datos de pasarelas en el periodo seleccionado.
        </p>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="gateway-analytics-heading"
          className="table-scroll max-h-[360px]"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-xs">
            <caption className="sr-only">
              Rendimiento por pasarela de pago: aprobación, rechazo, volumen y comisiones
            </caption>
            <thead className="sticky top-0 z-10 bg-slate-950 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">
                  Pasarela
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Aceptados
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Pendientes
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Cancel./Fallidos
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Cobrado
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Atrapado
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Comisión est.
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {gateways.map((gw) => (
                <tr key={gw.key} className="hover:bg-slate-800/30">
                  <th scope="row" className="whitespace-nowrap px-3 py-2.5 font-medium text-slate-100">
                    <span>{gw.label}</span>
                    <span className="ml-2 text-[11px] font-normal text-slate-500">
                      ({gw.totalAttempts})
                    </span>
                  </th>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-emerald-300">
                    {gw.approvalRatePct.toFixed(1)}%{" "}
                    <span className="text-[11px] text-slate-500">({gw.paidOrders})</span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-sky-300">
                    {gw.pendingRatePct.toFixed(1)}%{" "}
                    <span className="text-[11px] text-slate-500">({gw.pendingOrders})</span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-rose-300">
                    {gw.rejectionRatePct.toFixed(1)}%{" "}
                    <span className="text-[11px] text-slate-500">({gw.failedOrders})</span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-100">
                    {formatEur(gw.paidRevenue, true)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-amber-300">
                    {formatEur(gw.trappedRevenue, true)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-400">
                    {formatEur(gw.estimatedFeesEur)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
