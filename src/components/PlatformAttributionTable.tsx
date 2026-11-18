import { GitBranch, Layers } from "lucide-react";
import { formatEur } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import type { PlatformAttributionRow } from "@/lib/metrics/orderMetrics";

interface PlatformAttributionTableProps {
  rows: PlatformAttributionRow[];
}

export function PlatformAttributionTable({ rows }: PlatformAttributionTableProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 shadow-lg backdrop-blur-sm">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <GitBranch className="h-4 w-4" />
          </span>
          <div>
            <h2 id="platform-attribution-heading" className="text-sm font-semibold text-white">
              Cierre por Plataforma (First-Touch vs Last-Touch)
            </h2>
            <p className="text-[11px] text-slate-400">
              Atribución de primer contacto comercial vs conversión final de compra
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-[10px] uppercase font-mono text-slate-400">
          Solo pedidos cobrados
        </Badge>
      </header>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">
          Aún no hay pedidos cobrados en el periodo seleccionado.
        </p>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="platform-attribution-heading"
          className="table-scroll max-h-[380px] rounded-lg border border-slate-800/80 bg-slate-950/60"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-xs">
            <caption className="sr-only">
              Desglose de pedidos e ingresos por plataforma en primer y último contacto
            </caption>
            <thead className="sticky top-0 z-10 bg-slate-900/90 backdrop-blur-sm text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5">
                  Plataforma
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  First-Touch
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Ingresos First
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Last-Touch
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Ingresos Last
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Asistidas / Diferidas
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {rows.map((row) => (
                <tr
                  key={row.slug}
                  className="transition-colors hover:bg-slate-800/40"
                >
                  <th
                    scope="row"
                    className="whitespace-nowrap px-3.5 py-3 font-medium text-slate-100 flex items-center gap-2"
                  >
                    <Layers className="h-3.5 w-3.5 text-indigo-400/80" />
                    <span>{row.platform}</span>
                  </th>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-slate-200">
                    {row.firstTouchOrders}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums font-medium text-emerald-400">
                    {formatEur(row.firstTouchRevenue, true)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-slate-300">
                    {row.lastTouchOrders}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-slate-200">
                    {formatEur(row.lastTouchRevenue, true)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-indigo-300">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-semibold">{row.assistedOrders}</span>
                      <span className="rounded bg-indigo-500/10 px-1 py-0.2 text-[10px] text-indigo-300 border border-indigo-500/20">
                        {row.assistedRatePct.toFixed(0)}%
                      </span>
                    </span>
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
