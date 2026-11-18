"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator, Trash2 } from "lucide-react";
import { ExpenseDialog } from "@/components/ExpenseDialog";
import { formatEur } from "@/lib/format";
import type { MultichannelPnLSummary } from "@/lib/metrics/orderMetrics";
import type { ChannelExpense } from "@/types/domain";

interface MultichannelPnLSectionProps {
  storeId: string;
  storeName: string;
  canEdit: boolean;
  pnl: MultichannelPnLSummary;
  expenses: ChannelExpense[];
}

export function MultichannelPnLSection({
  storeId,
  storeName,
  canEdit,
  pnl,
  expenses,
}: MultichannelPnLSectionProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(expenseId: string) {
    setDeletingId(expenseId);
    try {
      const res = await fetch(
        `/api/expenses?id=${encodeURIComponent(expenseId)}&store_id=${encodeURIComponent(storeId)}`,
        { method: "DELETE" }
      );
      if (res.ok) router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-emerald-400" />
          <h2 id="pnl-multichannel-heading" className="text-sm font-semibold text-white">
            P&L Multicanal, Gasto por Marketplace & CPA (First / Last Touch)
          </h2>
        </div>
        {canEdit ? <ExpenseDialog storeId={storeId} storeName={storeName} /> : null}
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
          <p className="text-xs text-slate-400">Inversión Registrada</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-white">
            {formatEur(pnl.totalSpendEur)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
          <p className="text-xs text-slate-400">MER Global (Ingresos / Gasto)</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-300">
            {pnl.mer !== null ? `${pnl.mer.toFixed(2)}x` : "—"}
          </p>
        </div>
        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
          <p className="text-xs text-slate-400">CPA Blended</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-indigo-300">
            {pnl.blendedCpa !== null ? formatEur(pnl.blendedCpa) : "—"}
          </p>
        </div>
      </div>

      {pnl.rows.length === 0 ? (
        <p className="py-4 text-center text-xs text-slate-500">
          Registra gastos de marketplaces o ingesta pedidos para ver CPA y ROAS por canal.
        </p>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="pnl-multichannel-heading"
          className="table-scroll max-h-[340px]"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-xs">
            <caption className="sr-only">
              Rentabilidad por canal con gasto, CPA First-Touch, CPA Last-Touch y ROAS
            </caption>
            <thead className="sticky top-0 z-10 bg-slate-950 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5">
                  Canal
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Gasto
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Pedidos F / L
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  Ingresos First
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  CPA First
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  CPA Last
                </th>
                <th scope="col" className="border-b border-slate-800 px-3 py-2.5 text-right">
                  ROAS First
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {pnl.rows.map((row) => (
                <tr key={row.slug} className="hover:bg-slate-800/30">
                  <th scope="row" className="whitespace-nowrap px-3 py-2.5 font-medium text-slate-100">
                    {row.channelName}
                  </th>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-amber-300">
                    {row.spendEur > 0 ? formatEur(row.spendEur) : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-300">
                    {row.firstTouchOrders} / {row.lastTouchOrders}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-emerald-300">
                    {formatEur(row.firstTouchRevenue, true)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-100">
                    {row.cpaFirstTouch !== null ? formatEur(row.cpaFirstTouch) : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-300">
                    {row.cpaLastTouch !== null ? formatEur(row.cpaLastTouch) : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-indigo-300">
                    {row.roasFirstTouch !== null ? `${row.roasFirstTouch.toFixed(2)}x` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {expenses.length > 0 ? (
        <div className="border-t border-slate-800/80 pt-4">
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            Facturas del periodo ({expenses.length})
          </h3>
          <ul className="space-y-1.5">
            {expenses.map((exp) => (
              <li
                key={exp.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-slate-100">{exp.channel_name}</span>
                  <span className="font-mono text-slate-400">
                    {String(exp.period_month).padStart(2, "0")}/{exp.period_year}
                  </span>
                  {exp.invoice_number ? (
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
                      {exp.invoice_number}
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-medium tabular-nums text-amber-300">
                    {formatEur(exp.cost_eur)}
                  </span>
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(exp.id)}
                      disabled={deletingId === exp.id}
                      aria-label={`Eliminar gasto de ${exp.channel_name}`}
                      className="rounded p-1 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
