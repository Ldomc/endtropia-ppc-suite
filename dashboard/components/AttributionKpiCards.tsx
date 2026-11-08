'use client';

import React from 'react';
import { ShoppingBag, Bot, CheckCircle2 } from 'lucide-react';

interface AttributionKpiCardsProps {
  paidRevenue: number;
  paidCount: number;
  totalCount: number;
  aiPaidCount: number;
}

export function AttributionKpiCards({
  paidRevenue,
  paidCount,
  totalCount,
  aiPaidCount
}: AttributionKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-gradient-to-br from-emerald-950/40 via-zinc-900/60 to-zinc-900/40 border border-emerald-500/30 p-5 rounded-2xl shadow-lg">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Ventas Reales Cobradas</p>
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
        </div>
        <p className="text-3xl font-extrabold text-white mt-1.5">
          {paidRevenue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
        </p>
        <p className="text-xs text-zinc-400 mt-1">Facturación cobrada en banco ({paidCount} compras)</p>
      </div>

      <div className="bg-zinc-900/40 border border-zinc-800/80 p-5 rounded-2xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Compras Completadas</p>
          <ShoppingBag className="w-4 h-4 text-indigo-400" />
        </div>
        <p className="text-3xl font-extrabold text-white mt-1.5">{paidCount}</p>
        <p className="text-xs text-zinc-400 mt-1">De un total de {totalCount} pedidos rastreados</p>
      </div>

      <div className="bg-zinc-900/40 border border-zinc-800/80 p-5 rounded-2xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Compras Vía Motores IA</p>
          <Bot className="w-4 h-4 text-emerald-400" />
        </div>
        <p className="text-3xl font-extrabold text-white mt-1.5">{aiPaidCount}</p>
        <p className="text-xs text-zinc-400 mt-1">Compras cerradas originadas en ChatGPT y chatbots</p>
      </div>
    </div>
  );
}

