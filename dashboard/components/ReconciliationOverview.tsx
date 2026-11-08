'use client';

import React from 'react';
import { DailyReconciliation, Client } from '@/types';
import { AlertCircle } from 'lucide-react';

interface ReconciliationOverviewProps {
  reconciliation: DailyReconciliation | null;
  client: Client | null;
}

export function ReconciliationOverview({ reconciliation, client }: ReconciliationOverviewProps) {
  if (!reconciliation) {
    return (
      <div className="bg-zinc-900/30 border border-zinc-800/80 p-5 rounded-2xl text-center text-zinc-500 text-xs">
        No hay datos de reconciliación suficientes para hoy.
      </div>
    );
  }

  const spend = Number(reconciliation.ads_spend || 0);
  const realRev = Number(reconciliation.real_google_revenue || 0);
  const reportedRev = Number(reconciliation.google_reported_revenue || 0);
  const realROAS = Number(reconciliation.real_google_roas || 0);
  const targetROAS = Number(reconciliation.roas_target || client?.roas_target || 4.0);

  const diff = reportedRev - realRev;

  return (
    <div className="bg-gradient-to-r from-zinc-950 via-zinc-900/80 to-zinc-950 border border-zinc-800 p-5 rounded-2xl shadow-xl">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Reconciliación de Rentabilidad en Tiempo Real (ROAS Real)
            </span>
            <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">
              {reconciliation.date}
            </span>
          </div>
          <h3 className="text-xl font-bold text-white mt-1">
            Gasto en Google Ads: <span className="text-rose-400">{spend.toFixed(2)} €</span> ➔ Ventas Reales WC: <span className="text-emerald-400">{realRev.toFixed(2)} €</span>
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-zinc-900/90 border border-zinc-800 px-3.5 py-2 rounded-xl text-right">
            <p className="text-[10px] text-zinc-400 uppercase font-semibold">ROAS Real</p>
            <p className={`text-xl font-extrabold ${realROAS >= targetROAS ? 'text-emerald-400' : 'text-amber-400'}`}>
              {realROAS.toFixed(2)}x
            </p>
          </div>

          <div className="bg-zinc-900/90 border border-zinc-800 px-3.5 py-2 rounded-xl text-right">
            <p className="text-[10px] text-zinc-400 uppercase font-semibold">ROAS Reportado Google</p>
            <p className="text-xl font-extrabold text-zinc-300">
              {spend > 0 ? (reportedRev / spend).toFixed(2) : '0.00'}x
            </p>
          </div>
        </div>
      </div>

      {/* Discrepancy Note */}
      {diff > 0 && (
        <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
          <span className="flex items-center gap-1.5 text-amber-300">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            Discrepancia detectada: Google reporta {reportedRev.toFixed(2)} €, pero solo {realRev.toFixed(2)} € corresponden a pedidos reales cobrados en WooCommerce.
          </span>
          <span className="text-zinc-500 hidden sm:inline">Protegido por Endtropia Closed-Loop</span>
        </div>
      )}
    </div>
  );
}

