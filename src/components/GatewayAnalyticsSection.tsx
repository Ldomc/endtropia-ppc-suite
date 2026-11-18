import { CreditCard, DollarSign } from "lucide-react";
import { formatEur } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import type { GatewayMetricRow } from "@/lib/metrics/orderMetrics";

interface GatewayAnalyticsSectionProps {
  gateways: GatewayMetricRow[];
}

export function GatewayAnalyticsSection({
  gateways,
}: GatewayAnalyticsSectionProps) {
  const totalEstimatedFees = gateways.reduce(
    (sum, g) => sum + g.estimatedFeesEur,
    0
  );

  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 shadow-lg backdrop-blur-sm">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <CreditCard className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="gateway-analytics-heading"
              className="text-sm font-semibold text-white"
            >
              Analítica de Pasarelas de Pago
            </h2>
            <p className="text-[11px] text-slate-400">
              Aprobación, capital en limbo pendiente, fricción de cobro y comisiones estimadas
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="gap-1 font-mono text-xs tabular-nums text-slate-300 border-slate-700"
          >
            <DollarSign className="h-3 w-3 text-amber-400" />
            <span>Comisiones est.: {formatEur(totalEstimatedFees)}</span>
          </Badge>
        </div>
      </header>

      {gateways.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">
          Sin datos de pasarelas en el periodo seleccionado.
        </p>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="gateway-analytics-heading"
          className="table-scroll max-h-[380px] rounded-lg border border-slate-800/80 bg-slate-950/60"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-xs">
            <caption className="sr-only">
              Rendimiento por pasarela de pago: aprobación, rechazo, volumen y comisiones
            </caption>
            <thead className="sticky top-0 z-10 bg-slate-900/90 backdrop-blur-sm text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5">
                  Pasarela
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Aceptados
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Pendientes
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Cancel./Fallidos
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Cobrado
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Atrapado
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Comisión est.
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {gateways.map((gw) => (
                <tr key={gw.key} className="transition-colors hover:bg-slate-800/40">
                  <th scope="row" className="whitespace-nowrap px-3.5 py-3 font-medium text-slate-100">
                    <div className="flex flex-col">
                      <span className="font-semibold">{gw.label}</span>
                      <span className="text-[10px] text-slate-500">
                        {gw.totalAttempts} transacciones
                      </span>
                    </div>
                  </th>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                      {gw.approvalRatePct.toFixed(1)}%
                    </span>
                    <span className="ml-1 text-[11px] text-slate-500">({gw.paidOrders})</span>
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-sky-400 font-medium">
                      {gw.pendingRatePct.toFixed(1)}%
                    </span>
                    <span className="ml-1 text-[11px] text-slate-500">({gw.pendingOrders})</span>
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                      {gw.rejectionRatePct.toFixed(1)}%
                    </span>
                    <span className="ml-1 text-[11px] text-slate-500">({gw.failedOrders})</span>
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums font-semibold text-slate-100">
                    {formatEur(gw.paidRevenue, true)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums font-medium text-amber-300">
                    {formatEur(gw.trappedRevenue, true)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-slate-400">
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
