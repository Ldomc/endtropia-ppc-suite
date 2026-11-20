"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator, ChevronDown, Pencil, Trash2 } from "lucide-react";
import { ExpenseDialog } from "@/components/ExpenseDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatEur } from "@/lib/format";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import type { MultichannelPnLSummary } from "@/lib/metrics/orderMetrics";
import type { ChannelExpense } from "@/types/domain";

interface MultichannelPnLSectionProps {
  storeId: string;
  storeName: string;
  canEdit: boolean;
  pnl: MultichannelPnLSummary;
  expenses: ChannelExpense[];
  availableChannels?: string[];
}

export function MultichannelPnLSection({
  storeId,
  storeName,
  canEdit,
  pnl,
  expenses,
  availableChannels = [],
}: MultichannelPnLSectionProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = usePersistentState<boolean>(
    "et_section_pnl_open",
    true
  );

  const channelList = Array.from(
    new Set([...availableChannels, ...pnl.rows.map((r) => r.channelName)])
  );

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
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Calculator className="h-4 w-4" />
          </span>
          <div>
            <h2 id="pnl-multichannel-heading" className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span>P&L Multicanal & Gasto por Marketplace</span>
              <Badge variant="outline" className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                CPA & ROAS
              </Badge>
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canEdit ? (
            <ExpenseDialog
              storeId={storeId}
              storeName={storeName}
              availableChannels={channelList}
            />
          ) : null}

          {/* Collapsible toggle */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsOpen((prev) => !prev)}
            className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1.5 px-2.5 border-border bg-card shadow-xs"
          >
            <span>{isOpen ? "Ocultar" : "Ver"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </Button>
        </div>
      </header>

      {isOpen ? (
        <>
          {/* 3 Metrics Cards */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        <div className="rounded-xl border border-border/80 bg-card p-4 transition-all hover:border-border">
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Inversión Registrada
          </p>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-foreground">
            {formatEur(pnl.totalSpendEur)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">Marketplaces y plataformas</p>
        </div>

        <div className="rounded-xl border border-border/80 bg-card p-4 transition-all hover:border-border">
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            MER Global (Facturación / Inversión)
          </p>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {pnl.mer !== null ? `${pnl.mer.toFixed(2)}x` : "—"}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">Marketing Efficiency Ratio</p>
        </div>

        <div className="rounded-xl border border-border/80 bg-card p-4 transition-all hover:border-border">
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            CPA Blended
          </p>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
            {pnl.blendedCpa !== null ? formatEur(pnl.blendedCpa) : "—"}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">Coste medio por compra</p>
        </div>
      </div>

      {pnl.totalSpendEur === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/40 p-3.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
              i
            </span>
            <p>
              <strong className="text-foreground">Sin gastos registrados para este periodo.</strong> Registra la inversión mensual de Idealo, CPC o campañas de cada plataforma con el botón <strong>+ Registrar gasto</strong> para calcular CPA First/Last y ROAS.
            </p>
          </div>
        </div>
      ) : null}

      {pnl.rows.length === 0 ? (
        <p className="py-8 text-center text-xs text-muted-foreground">
          Registra gastos de marketplaces o ingesta pedidos para ver CPA y ROAS por canal.
        </p>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="pnl-multichannel-heading"
          className="table-scroll max-h-[360px] rounded-lg border border-border bg-card"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-xs">
            <caption className="sr-only">
              Rentabilidad por canal con gasto, CPA First-Touch, CPA Last-Touch y ROAS
            </caption>
            <thead className="sticky top-0 z-10 bg-muted/90 backdrop-blur-sm text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="border-b border-border px-3.5 py-2.5">
                  Canal
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  Gasto
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  Pedidos F / L
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  Ingresos First
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  CPA First
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  CPA Last
                </th>
                <th scope="col" className="border-b border-border px-3.5 py-2.5 text-right">
                  ROAS First
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {pnl.rows.map((row) => (
                <tr key={row.slug} className="transition-colors hover:bg-muted/40">
                  <th scope="row" className="whitespace-nowrap px-3.5 py-3 font-semibold text-foreground">
                    {row.channelName}
                  </th>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-amber-600 dark:text-amber-300 font-medium">
                    {row.spendEur > 0 ? formatEur(row.spendEur) : "—"}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-muted-foreground">
                    {row.firstTouchOrders} / {row.lastTouchOrders}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                    {formatEur(row.firstTouchRevenue, true)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-foreground">
                    {row.cpaFirstTouch !== null ? formatEur(row.cpaFirstTouch) : "—"}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-muted-foreground">
                    {row.cpaLastTouch !== null ? formatEur(row.cpaLastTouch) : "—"}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono tabular-nums text-indigo-600 dark:text-indigo-400 font-semibold">
                    {row.roasFirstTouch !== null ? `${row.roasFirstTouch.toFixed(2)}x` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {expenses.length > 0 ? (
        <div className="border-t border-border/70 pt-4">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Facturas del periodo ({expenses.length})
          </h3>
          <ul className="space-y-1.5">
            {expenses.map((exp) => (
              <li
                key={exp.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-card px-3.5 py-2 text-xs transition-colors hover:border-border"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-foreground">{exp.channel_name}</span>
                  <span className="font-mono text-muted-foreground text-[11px]">
                    {String(exp.period_month).padStart(2, "0")}/{exp.period_year}
                  </span>
                  {exp.invoice_number ? (
                    <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground">
                      {exp.invoice_number}
                    </Badge>
                  ) : null}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold tabular-nums text-amber-600 dark:text-amber-300">
                    {formatEur(exp.cost_eur)}
                  </span>
                  {canEdit ? (
                    <div className="flex items-center gap-1">
                      <ExpenseDialog
                        storeId={storeId}
                        storeName={storeName}
                        availableChannels={channelList}
                        initialExpense={exp}
                        trigger={
                          <span
                            role="button"
                            aria-label={`Editar gasto de ${exp.channel_name}`}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </span>
                        }
                      />
                      <button
                        type="button"
                        onClick={() => handleDelete(exp.id)}
                        disabled={deletingId === exp.id}
                        aria-label={`Eliminar gasto de ${exp.channel_name}`}
                        className="rounded p-1 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-300 disabled:opacity-50 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      </>
      ) : (
        <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>Inversión: {formatEur(pnl.totalSpendEur)} · Cobrado: {formatEur(pnl.totalPaidRevenue)} · MER: {pnl.mer !== null ? `${pnl.mer.toFixed(2)}x` : "—"} · CPA Blended: {pnl.blendedCpa !== null ? formatEur(pnl.blendedCpa) : "—"}</span>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400">Haz clic en &quot;Ver&quot; para desplegar P&L</span>
        </div>
      )}
    </section>
  );
}
