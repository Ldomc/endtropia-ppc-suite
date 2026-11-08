'use client';

import React, { useMemo } from 'react';
import { OrderAttribution } from '@/types';
import { CreditCard, Landmark, Smartphone, Wallet, HelpCircle } from 'lucide-react';

interface GatewayAnalyticsBarProps {
  orders: OrderAttribution[];
  selectedGateway?: string | null;
  onSelectGateway?: (gateway: string | null) => void;
}

export function normalizeGatewayTitle(o: OrderAttribution): string {
  const raw = (o.payment_method || '').toLowerCase();
  const rawTitle = (o.payment_method_title || '').toLowerCase();
  
  if (raw === 'redsys' || rawTitle.includes('redsys') || rawTitle.includes('tarjeta') || rawTitle.includes('pago seguro')) {
    return 'Tarjeta / Redsys';
  }
  if (raw.includes('sequra') || rawTitle.includes('sequra') || rawTitle.includes('fraccionado')) {
    return 'Paga Fraccionado (seQura)';
  }
  if (raw.includes('bizum') || rawTitle.includes('bizum')) {
    return 'Bizum';
  }
  if (raw.includes('cetelem') || rawTitle.includes('cetelem')) {
    return 'Financiación con Cetelem';
  }
  if (raw.includes('paypal') || rawTitle.includes('paypal')) {
    return 'PayPal';
  }
  return o.payment_method_title || o.payment_method || 'Sin método registrado';
}

export function GatewayAnalyticsBar({ orders, selectedGateway, onSelectGateway }: GatewayAnalyticsBarProps) {
  const gatewayStats = useMemo(() => {
    if (!orders || orders.length === 0) return [];

    const map: Record<string, {
      name: string;
      rawMethod: string;
      total: number;
      paid: number;
      pending: number;
      failed: number;
      failedRevenue: number;
      paidRevenue: number;
    }> = {};

    orders.forEach(o => {
      const raw = (o.payment_method || '').toLowerCase();
      const title = normalizeGatewayTitle(o);
      
      if (!map[title]) {
        map[title] = {
          name: title,
          rawMethod: raw,
          total: 0,
          paid: 0,
          pending: 0,
          failed: 0,
          failedRevenue: 0,
          paidRevenue: 0,
        };
      }

      const rev = Number(o.revenue) || 0;
      map[title].total++;
      const s = (o.estado || '').toLowerCase();
      if (s === 'processing' || s === 'completed') {
        map[title].paid++;
        map[title].paidRevenue += rev;
      } else if (s === 'failed' || s === 'cancelled') {
        map[title].failed++;
        map[title].failedRevenue += rev;
      } else {
        map[title].pending++;
      }
    });

    return Object.values(map)
      .filter(g => g.total > 0)
      .map(g => {
        const approvalRate = g.total > 0 ? (g.paid / g.total) * 100 : 0;
        const rejectRate = g.total > 0 ? (g.failed / g.total) * 100 : 0;
        const pendingRate = Math.max(0, 100 - approvalRate - rejectRate);
        return {
          ...g,
          approvalRate,
          rejectRate,
          pendingRate,
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [orders]);

  if (gatewayStats.length === 0) return null;

  const getGatewayIcon = (raw: string, name: string) => {
    const n = name.toLowerCase();
    if (raw.includes('bizum') || n.includes('bizum')) return <Smartphone className="w-3.5 h-3.5 text-teal-400" />;
    if (raw.includes('sequra') || n.includes('sequra') || n.includes('fraccionado') || raw.includes('cetelem') || n.includes('cetelem')) {
      return <Landmark className="w-3.5 h-3.5 text-purple-400" />;
    }
    if (raw.includes('redsys') || raw.includes('card') || raw.includes('tarjeta') || n.includes('tarjeta') || n.includes('redsys')) {
      return <CreditCard className="w-3.5 h-3.5 text-blue-400" />;
    }
    if (raw.includes('paypal') || n.includes('paypal')) return <Wallet className="w-3.5 h-3.5 text-sky-400" />;
    return <HelpCircle className="w-3.5 h-3.5 text-zinc-500" />;
  };

  return (
    <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/70 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1.5">
        <span className="font-bold text-white flex items-center gap-1.5">
          <CreditCard className="w-4 h-4 text-indigo-400" />
          Rendimiento por Pasarela & Método de Pago (Aprobación vs Rechazo vs Pendientes)
        </span>
        <span className="text-[10px] text-zinc-400 font-mono">
          Clic en cualquier tarjeta para filtrar la tabla de abajo
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {gatewayStats.map((gw, idx) => {
          const isSelected = selectedGateway === gw.name;
          return (
            <div
              key={idx}
              onClick={() => onSelectGateway && onSelectGateway(isSelected ? null : gw.name)}
              className={`p-3 rounded-lg border transition-all cursor-pointer space-y-2 select-none ${
                isSelected 
                  ? 'bg-indigo-950/60 border-indigo-500 ring-1 ring-indigo-500/50 shadow-md shadow-indigo-950/50' 
                  : 'bg-zinc-950/70 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  {getGatewayIcon(gw.rawMethod, gw.name)}
                  <span className={`text-xs font-semibold truncate ${isSelected ? 'text-indigo-200' : 'text-zinc-200'}`} title={gw.name}>
                    {gw.name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-mono text-zinc-400">
                    {gw.total} {gw.total === 1 ? 'intento' : 'intentos'}
                  </span>
                  {isSelected && (
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-600 text-white font-mono">
                      ACTIVO
                    </span>
                  )}
                </div>
              </div>

              {/* Barra Tricolor: Verde (Aprobado), Ámbar (Pendiente/Abandono), Rojo (Rechazado) */}
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden flex" title={`Aprobados: ${gw.approvalRate.toFixed(0)}% | Pendientes: ${gw.pendingRate.toFixed(0)}% | Rechazados: ${gw.rejectRate.toFixed(0)}%`}>
                <div className="bg-emerald-500 h-full" style={{ width: `${gw.approvalRate}%` }} />
                <div className="bg-amber-500/80 h-full" style={{ width: `${gw.pendingRate}%` }} />
                <div className="bg-rose-500 h-full" style={{ width: `${gw.rejectRate}%` }} />
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-emerald-400 font-bold" title="Cobrados (processing / completed)">
                  ✓ {gw.approvalRate.toFixed(0)}% ({gw.paid})
                </span>
                {gw.pending > 0 && (
                  <span className="text-amber-400/90 font-medium" title="Pendientes o abandonados en pasarela (pending / on-hold)">
                    ⏳ {gw.pendingRate.toFixed(0)}% pend. ({gw.pending})
                  </span>
                )}
                <span className="text-rose-400 font-bold" title="Rechazados o cancelados (failed / cancelled)">
                  ✕ {gw.rejectRate.toFixed(0)}% ({gw.failed})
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
          );
        })}
      </div>
    </div>
  );
}
