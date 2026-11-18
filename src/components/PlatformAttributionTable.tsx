import { GitBranch } from "lucide-react";
import { formatEur } from "@/lib/format";
import type { PlatformAttributionRow } from "@/lib/metrics/orderMetrics";

interface PlatformAttributionTableProps {
  rows: PlatformAttributionRow[];
}

export function PlatformAttributionTable({ rows }: PlatformAttributionTableProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <header className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-indigo-400" />
          <h2 id="platform-attribution-heading" className="text-sm font-semibold text-white">
            Cierre por Plataforma (First-Touch vs Last-Touch)
          </h2>
        </div>
        <span className="text-xs text-slate-400">Solo pedidos cobrados</span>
      </header>

      {rows.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-500">
          Aún no hay pedidos cobrados en el periodo seleccionado.
        </p>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="platform-attribution-heading"
          className="table-scroll max-h-[360px]"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-xs">
            <caption className="sr-only">
              Desglose de pedidos e ingresos por plataforma en primer y último contacto
            </caption>
            <thead className="sticky top-0 z-10 bg-slate-950 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">
                  Plataforma
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  First-Touch
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Ingresos First
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Last-Touch
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Ingresos Last
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Asistidas / Diferidas
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map((row) => (
                <tr key={row.slug} className="hover:bg-slate-800/30">
                  <th scope="row" className="whitespace-nowrap px-3 py-2.5 font-medium text-slate-100">
                    {row.platform}
                  </th>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-200">
                    {row.firstTouchOrders}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-emerald-300">
                    {formatEur(row.firstTouchRevenue, true)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-300">
                    {row.lastTouchOrders}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-300">
                    {formatEur(row.lastTouchRevenue, true)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-indigo-300">
                    {row.assistedOrders} ({row.assistedRatePct.toFixed(0)}%)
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
