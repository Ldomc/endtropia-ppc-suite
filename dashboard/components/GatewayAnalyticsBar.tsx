'use client';

import React, { useMemo } from 'react';
import { OrderAttribution } from '@/types';
import { CreditCard, Landmark, Smartphone, Wallet, HelpCircle } from 'lucide-react';

interface GatewayAnalyticsBarProps {
  orders: OrderAttribution[];
}

export function GatewayAnalyticsBar({ orders }: GatewayAnalyticsBarProps) {
  const gatewayStats = useMemo(() => {
    if (!orders || orders.length === 0) return [];

    const map: Record<string, {
      name: string;
      rawMethod: string;
      total: number;
      paid: number;
      failed: number;
      failedRevenue: number;
      paidRevenue: number;
    }> = {};

    orders.forEach(o => {
      const raw = (o.payment_method || '').toLowerCase();
      const title = o.payment_method_title || o.payment_method || 'Sin método registrado';
      
      if (!map[title]) {
        map[title] = {
          name: title,
          rawMethod: raw,
          total: 0,
          paid: 0,
          failed: 0,
          failedRevenue: 0,
          paidRevenue: 0,
        };
      }

      const rev = Number(o.revenue) || 0;
      map[title].total++;
      if (o.estado === 'processing' || o.estado === 'completed') {
        map[title].paid++;
        map[title].paidRevenue += rev;
      } else if (o.estado === 'failed' || o.estado === 'cancelled') {
        map[title].failed++;
        map[title].failedRevenue += rev;
      }
    });

    return Object.values(map)
      .filter(g => g.total > 0)
      .map(g => {
        const approvalRate = g.total > 0 ? (g.paid / g.total) * 100 : 0;
        const rejectRate = g.total > 0 ? (g.failed / g.total) * 100 : 0;
        return {
          ...g,
          approvalRate,
          rejectRate,
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [orders]);

  if (gatewayStats.length === 0) return null;

  const getGatewayIcon = (raw: string) => {
    if (raw.includes('bizum')) return <Smartphone className="w-3.5 h-3.5 text-teal-400" />;
    if (raw.includes('sequra') || raw.includes('cetelem') || raw.includes('aplazame') || raw.includes('klarna')) {
      return <Landmark className="w-3.5 h-3.5 text-purple-400" />;
    }
    if (raw.includes('redsys') || raw.includes('stripe') || raw.includes('card') || raw.includes('tarjeta')) {
      return <CreditCard className="w-3.5 h-3.5 text-blue-400" />;
    }
    if (raw.includes('paypal')) return <Wallet className="w-3.5 h-3.5 text-sky-400" />;
    return <HelpCircle className="w-3.5 h-3.5 text-zinc-500" />;
  };

  return (
    <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/70 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-white flex items-center gap-1.5">
          <CreditCard className="w-4 h-4 text-indigo-400" />
          Rendimiento por Pasarela & Método de Pago (Aprobación vs Rechazo)
        </span>
        <span className="text-[10px] text-zinc-500 font-mono">
          Detectado dinámicamente de WooCommerce
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {gatewayStats.map((gw, idx) => (
          <div
            key={idx}
            className="p-3 rounded-lg bg-zinc-950/70 border border-zinc-800/80 hover:border-zinc-700 transition-colors space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 min-w-0">
                {getGatewayIcon(gw.rawMethod)}
                <span className="text-xs font-semibold text-zinc-200 truncate" title={gw.name}>
                  {gw.name}
                </span>
              </div>
              <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                {gw.total} {gw.total === 1 ? 'intento' : 'intentos'}
              </span>
            </div>

            {/* Barra de Proporción Aprobado / Rechazado */}
            <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden flex">
              <div
                className="bg-emerald-500 h-full"
                style={{ width: `${gw.approvalRate}%` }}
                title={`Aprobados: ${gw.approvalRate.toFixed(1)}%`}
              />
              <div
                className="bg-rose-500 h-full"
                style={{ width: `${gw.rejectRate}%` }}
                title={`Rechazados: ${gw.rejectRate.toFixed(1)}%`}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="text-emerald-400 font-bold">
                ✓ {gw.approvalRate.toFixed(0)}% aprobados ({gw.paid})
              </span>
              <span className="text-rose-400 font-bold">
                ✕ {gw.rejectRate.toFixed(0)}% rechazo ({gw.failed})
              </span>
            </div>

            {gw.failedRevenue > 0 && (
              <div className="pt-1 border-t border-zinc-900 flex items-center justify-between text-[10px]">
                <span className="text-zinc-500">Capital no cobrado:</span>
                <span className="text-amber-400 font-mono font-bold">
                  {gw.failedRevenue.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

