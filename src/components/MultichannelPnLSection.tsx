"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator, Trash2 } from "lucide-react";
import { ExpenseDialog } from "@/components/ExpenseDialog";
import { Badge } from "@/components/ui/badge";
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
    <section className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 shadow-lg backdrop-blur-sm space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/70 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Calculator className="h-4 w-4" />
          </span>
          <div>
            <h2 id="pnl-multichannel-heading" className="text-sm font-semibold text-white flex items-center gap-2">
              <span>P&L Multicanal & Gasto por Marketplace</span>
              <Badge variant="outline" className="text-[10px] font-mono text-emerald-400 border-emerald-500/30">
                CPA & ROAS
              </Badge>
            </h2>
            <p className="text-xs text-slate-400">
              Rentabilidad por canal de venta cruzando atribución First/Last Touch con inversión
            </p>
          </div>
        </div>
        {canEdit ? <ExpenseDialog storeId={storeId} storeName={storeName} /> : null}
      </header>

      {/* 3 Metrics Cards */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-4 transition-all hover:border-slate-700/80">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Inversión Registrada
          </p>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-white">
            {formatEur(pnl.totalSpendEur)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Marketplaces y plataformas</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-4 transition-all hover:border-slate-700/80">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            MER Global (Facturación / Inversión)
          </p>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-emerald-400">
            {pnl.mer !== null ? `${pnl.mer.toFixed(2)}x` : "—"}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Marketing Efficiency Ratio</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-4 transition-all hover:border-slate-700/80">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            CPA Blended
          </p>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-indigo-400">
            {pnl.blendedCpa !== null ? formatEur(pnl.blendedCpa) : "—"}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Coste medio por compra</p>
        </div>
      </div>

      {pnl.rows.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">
          Registra gastos de marketplaces o ingesta pedidos para ver CPA y ROAS por canal.
        </p>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="pnl-multichannel-heading"
          className="table-scroll max-h-[360px] rounded-lg border border-slate-800/80 bg-slate-950/60"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-xs">
            <caption className="sr-only">
              Rentabilidad por canal con gasto, CPA First-Touch, CPA Last-Touch y ROAS
            </caption>
            <thead className="sticky top-0 z-10 bg-slate-900/90 backdrop-blur-sm text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5">
                  Canal
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Gasto
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Pedidos F / L
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  Ingresos First
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  CPA First
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  CPA Last
                </th>
                <th scope="col" className="border-b border-slate-800 px-3.5 py-2.5 text-right">
                  ROAS First
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {pnl.rows.map((row) => (
                <tr key={row.slug} className="transition-colors hover:bg-slate-800/40">
                  <th scope="row" className="whitespace-nowrap px-3.5 py-3 font-semibold text-slate-100">
                    {row.channelName}
                  </th>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-amber-300 font-medium">
                    {row.spendEur > 0 ? formatEur(row.spendEur) : "—"}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-slate-300">
                    {row.firstTouchOrders} / {row.lastTouchOrders}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-emerald-400 font-medium">
                    {formatEur(row.firstTouchRevenue, true)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-slate-200">
                    {row.cpaFirstTouch !== null ? formatEur(row.cpaFirstTouch) : "—"}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-slate-300">
                    {row.cpaLastTouch !== null ? formatEur(row.cpaLastTouch) : "—"}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-indigo-400 font-semibold">
                    {row.roasFirstTouch !== null ? `${row.roasFirstTouch.toFixed(2)}x` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {expenses.length > 0 ? (
        <div className="border-t border-slate-800/70 pt-4">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Facturas del periodo ({expenses.length})
          </h3>
          <ul className="space-y-1.5">
            {expenses.map((exp) => (
              <li
                key={exp.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/70 px-3.5 py-2 text-xs transition-colors hover:border-slate-700"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-100">{exp.channel_name}</span>
                  <span className="font-mono text-slate-400 text-[11px]">
                    {String(exp.period_month).padStart(2, "0")}/{exp.period_year}
                  </span>
                  {exp.invoice_number ? (
                    <Badge variant="outline" className="font-mono text-[10px] text-slate-400">
                      {exp.invoice_number}
                    </Badge>
                  ) : null}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold tabular-nums text-amber-300">
                    {formatEur(exp.cost_eur)}
                  </span>
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(exp.id)}
                      disabled={deletingId === exp.id}
                      aria-label={`Eliminar gasto de ${exp.channel_name}`}
                      className="rounded p-1 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50 transition-colors"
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
