'use client';

import React, { useMemo } from 'react';
import { OrderAttribution } from '@/types';
import { Landmark } from 'lucide-react';

interface GatewayAnnualBreakdownProps {
  orders: OrderAttribution[];
}

export function GatewayAnnualBreakdown({ orders }: GatewayAnnualBreakdownProps) {
  const breakdown = useMemo(() => {
    const map: Record<string, {
      name: string;
      raw: string;
      total: number;
      paidCount: number;
      failedCount: number;
      paidVolume: number;
      failedVolume: number;
      feePercent: number;
    }> = {};

    orders.forEach(o => {
      const raw = (o.payment_method || '').toLowerCase();
      const title = o.payment_method_title || o.payment_method || 'Sin método registrado';
      const rev = Number(o.revenue) || 0;
      const isPaid = o.estado === 'processing' || o.estado === 'completed';

      let feePercent = 0.5; // Tarjetas por defecto
      if (raw.includes('bizum')) feePercent = 0.8;
      else if (raw.includes('sequra') || raw.includes('cetelem') || raw.includes('aplazame') || raw.includes('klarna')) {
        feePercent = 3.0; // Financieras BNPL
      } else if (raw.includes('bacs') || raw.includes('transfer')) {
        feePercent = 0.0; // Transferencia
      }

      if (!map[title]) {
        map[title] = {
          name: title,
          raw,
          total: 0,
          paidCount: 0,
          failedCount: 0,
          paidVolume: 0,
          failedVolume: 0,
          feePercent
        };
      }

      map[title].total++;
      if (isPaid) {
        map[title].paidCount++;
        map[title].paidVolume += rev;
      } else {
        map[title].failedCount++;
        map[title].failedVolume += rev;
      }
    });

    return Object.values(map)
      .filter(g => g.total > 0)
      .sort((a, b) => b.paidVolume - a.paidVolume);
  }, [orders]);

  const totalEstimatedFees = breakdown.reduce((sum, g) => sum + (g.paidVolume * (g.feePercent / 100)), 0);

  return (
    <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Landmark className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Radiografía Anual de Pasarelas & Coste Bancario</h3>
            <p className="text-xs text-zinc-400">Distribución de cobro real, tasa de éxito y estimación de comisiones soportadas</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-xl">
          <span className="text-zinc-400">Comisiones bancarias estimadas:</span>
          <span className="text-amber-400 font-bold">~{totalEstimatedFees.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {breakdown.map((gw, idx) => {
          const approvalRate = gw.total > 0 ? (gw.paidCount / gw.total) * 100 : 0;
          const estimatedFee = gw.paidVolume * (gw.feePercent / 100);

          return (
            <div key={idx} className="p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-xs truncate max-w-[170px]" title={gw.name}>
                  {gw.name}
                </span>
                <span className="text-[10px] font-mono text-zinc-400">
                  {gw.paidCount} cobrados de {gw.total}
                </span>
              </div>

              <div className="flex items-baseline justify-between font-mono">
                <div>
                  <span className="text-zinc-500 text-[10px] block">Facturación cobrada:</span>
                  <span className="text-emerald-400 font-bold text-sm">
                    {gw.paidVolume.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-zinc-500 text-[10px] block">Tasa de éxito:</span>
                  <span className={`font-bold text-xs ${approvalRate >= 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {approvalRate.toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* Barra de Proporción */}
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden flex">
                <div className="bg-emerald-500 h-full" style={{ width: `${approvalRate}%` }} />
                <div className="bg-rose-500 h-full" style={{ width: `${100 - approvalRate}%` }} />
              </div>

              <div className="flex items-center justify-between text-[10px] text-zinc-400 pt-1 border-t border-zinc-900 font-mono">
                <span>Comisión (~{gw.feePercent}%):</span>
                <span className="text-zinc-300 font-semibold">~{estimatedFee.toFixed(0)} €</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
