'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { OrderAttribution } from '@/types';
import { Calculator, TrendingUp, DollarSign, ShoppingBag, Sparkles, Bot, Layers, ArrowRight, Compass } from 'lucide-react';

interface IdealoCpaCalculatorProps {
  orders: OrderAttribution[];
}

export function IdealoCpaCalculator({ orders }: IdealoCpaCalculatorProps) {
  const [idealoSpend, setIdealoSpend] = useState<number>(1311.42);

  // Load from localStorage if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem('endtropia_idealo_monthly_spend');
      if (saved) {
        const num = parseFloat(saved);
        if (!isNaN(num) && num > 0) setIdealoSpend(num);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSpendChange = (val: number) => {
    setIdealoSpend(val);
    try {
      localStorage.setItem('endtropia_idealo_monthly_spend', String(val));
    } catch {
      // ignore
    }
  };

  // Paid orders only
  const paidOrders = useMemo(() => orders.filter(o => {
    const s = (o.estado || '').toLowerCase();
    return s === 'processing' || s === 'completed';
  }), [orders]);

  // Idealo First-Touch (Descubrimiento / Adquisición)
  const idealoFirstOrders = useMemo(() => paidOrders.filter(o => {
    const p1 = (o.first_platform || '').toLowerCase();
    return p1.includes('idealo');
  }), [paidOrders]);

  // Idealo Last-Touch (Cierre directo en la sesión)
  const idealoLastOrders = useMemo(() => paidOrders.filter(o => {
    const p2 = (o.last_platform || '').toLowerCase();
    return p2.includes('idealo');
  }), [paidOrders]);

  // Idealo Global (Cualquiera de los dos)
  const idealoAllOrders = useMemo(() => paidOrders.filter(o => {
    const p1 = (o.first_platform || '').toLowerCase();
    const p2 = (o.last_platform || '').toLowerCase();
    return p1.includes('idealo') || p2.includes('idealo');
  }), [paidOrders]);

  // Ventas Asistidas: Entraron por Idealo pero cerraron por Directo/Google/Otro
  const idealoAssistedOrders = useMemo(() => idealoFirstOrders.filter(o => {
    const p2 = (o.last_platform || '').toLowerCase();
    return !p2.includes('idealo');
  }), [idealoFirstOrders]);

  const idealoFirstCount = idealoFirstOrders.length;
  const idealoLastCount = idealoLastOrders.length;
  const idealoTotalCount = idealoAllOrders.length;
  const idealoAssistedCount = idealoAssistedOrders.length;

  const idealoRevenue = idealoAllOrders.reduce((sum, o) => sum + (Number(o.revenue) || 0), 0);
  
  // CPAs
  const cpaFirstTouch = idealoFirstCount > 0 ? (idealoSpend / idealoFirstCount) : 0;
  const cpaLastTouch = idealoLastCount > 0 ? (idealoSpend / idealoLastCount) : 0;
  const idealoRoas = idealoSpend > 0 ? (idealoRevenue / idealoSpend) : 0;
  const assistedRate = idealoFirstCount > 0 ? ((idealoAssistedCount / idealoFirstCount) * 100) : 0;

  // Google breakdown
  const googleOrders = useMemo(() => paidOrders.filter(o => {
    const p1 = (o.first_platform || '').toLowerCase();
    const p2 = (o.last_platform || '').toLowerCase();
    return p1.includes('google') || p2.includes('google');
  }), [paidOrders]);
  const googleCount = googleOrders.length;
  const googleRevenue = googleOrders.reduce((sum, o) => sum + (Number(o.revenue) || 0), 0);

  // AI breakdown
  const aiOrders = useMemo(() => paidOrders.filter(o => {
    const p1 = (o.first_platform || '').toLowerCase();
    const p2 = (o.last_platform || '').toLowerCase();
    return p1.includes('chatgpt') || p1.includes('claude') || p2.includes('chatgpt');
  }), [paidOrders]);
  const aiCount = aiOrders.length;
  const aiRevenue = aiOrders.reduce((sum, o) => sum + (Number(o.revenue) || 0), 0);

  return (
    <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 shadow-xl space-y-5">
      {/* Header with Title & Editable Input */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Calculadora de CPA Multicanal & Idealo
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Doble Métrica PPC
              </span>
            </h3>
            <p className="text-xs text-zinc-400">
              Reconciliación dual de CPA First-Touch (Adquisición) vs Last-Touch (Cierre) con ventas asistidas
            </p>
          </div>
        </div>

        {/* Input Gasto Mensual Idealo */}
        <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-xl">
          <DollarSign className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-medium text-zinc-400">Gasto Idealo (€):</span>
          <input
            type="number"
            min="0"
            step="50"
            value={idealoSpend}
            onChange={(e) => handleSpendChange(parseFloat(e.target.value) || 0)}
            className="w-24 bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-xs font-bold text-amber-300 text-right focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Main Idealo KPI Highlights: 4 Balanced Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Card 1: Pedidos & Facturación */}
        <div className="bg-zinc-950/60 border border-zinc-800 p-3.5 rounded-xl">
          <p className="text-[11px] font-semibold text-zinc-400 uppercase">Pedidos & Facturación</p>
          <p className="text-xl font-black text-white mt-1 flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            {idealoTotalCount} <span className="text-xs font-normal text-zinc-500">compras</span>
          </p>
          <div className="text-xs font-bold text-emerald-400 mt-1">
            {idealoRevenue.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} € cobrados
          </div>
        </div>

        {/* Card 2: CPA First Touch (Adquisición) */}
        <div className="bg-gradient-to-br from-amber-950/40 to-zinc-950/60 border border-amber-500/40 p-3.5 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-amber-300 uppercase flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              CPA First-Touch
            </p>
            <span className="text-[9px] font-bold bg-amber-500/20 text-amber-200 px-1.5 py-0.5 rounded">Adquisición</span>
          </div>
          <p className="text-xl font-black text-white mt-1">
            {cpaFirstTouch.toFixed(2)} € <span className="text-xs font-normal text-zinc-400">/ pedido</span>
          </p>
          <div className="text-[10px] text-zinc-400 mt-1">
            {idealoFirstCount} ventas nacieron en Idealo
          </div>
        </div>

        {/* Card 3: CPA Last Touch (Cierre Directo) */}
        <div className="bg-zinc-950/60 border border-zinc-800 p-3.5 rounded-xl">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-indigo-300 uppercase flex items-center gap-1">
              <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
              CPA Last-Touch
            </p>
            <span className="text-[9px] font-bold bg-indigo-500/20 text-indigo-200 px-1.5 py-0.5 rounded">Cierre</span>
          </div>
          <p className="text-xl font-black text-white mt-1">
            {cpaLastTouch.toFixed(2)} € <span className="text-xs font-normal text-zinc-400">/ pedido</span>
          </p>
          <div className="text-[10px] text-zinc-400 mt-1">
            {idealoLastCount} ventas cerraron en la sesión
          </div>
        </div>

        {/* Card 4: ROAS & Ventas Asistidas */}
        <div className="bg-gradient-to-br from-emerald-950/30 to-zinc-950/60 border border-emerald-500/30 p-3.5 rounded-xl">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-emerald-300 uppercase">ROAS & Asistencias</p>
            <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              {idealoRoas.toFixed(1)}x
            </span>
          </div>
          <p className="text-xl font-black text-white mt-1">
            {assistedRate.toFixed(0)}% <span className="text-xs font-normal text-zinc-400">diferidas</span>
          </p>
          <div className="text-[10px] text-zinc-400 mt-1">
            {idealoAssistedCount} pedidos volvieron por Directo
          </div>
        </div>
      </div>

      {/* Multichannel Cross-Comparison Table with Dual CPA */}
      <div className="border border-zinc-800/80 rounded-xl overflow-hidden bg-zinc-950/40 text-xs">
        <div className="px-4 py-2.5 bg-zinc-900/60 border-b border-zinc-800 flex items-center justify-between text-zinc-400 font-semibold text-[11px]">
          <span className="flex items-center gap-1.5 text-white">
            <Layers className="w-3.5 h-3.5 text-indigo-400" /> Comparativa de Canales (Doble Métrica CPA)
          </span>
          <span>Reconciliación con Facturación Real en Banco</span>
        </div>
        <div className="divide-y divide-zinc-800/60">
          {/* Idealo Row */}
          <div className="p-3 grid grid-cols-1 md:grid-cols-4 items-center gap-2 hover:bg-zinc-900/30 transition-colors">
            <div className="font-semibold text-amber-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              Idealo Marketplace
            </div>
            <div className="text-zinc-300">
              <span className="font-bold text-white">{idealoTotalCount} pedidos</span>{' '}
              <span className="text-zinc-500 text-[10px]">({idealoFirstCount} First / {idealoLastCount} Last)</span>
            </div>
            <div className="text-emerald-400 font-bold">
              {idealoRevenue.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
            </div>
            <div className="text-left md:text-right font-mono text-zinc-200">
              CPA First: <span className="text-amber-300 font-bold">{cpaFirstTouch.toFixed(2)} €</span> • CPA Last: <span className="text-indigo-300 font-bold">{cpaLastTouch.toFixed(2)} €</span>
            </div>
          </div>

          {/* Google Row */}
          <div className="p-3 grid grid-cols-1 md:grid-cols-4 items-center gap-2 hover:bg-zinc-900/30 transition-colors">
            <div className="font-semibold text-blue-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              Google Ads & Orgánico
            </div>
            <div className="text-zinc-300">{googleCount} pedidos</div>
            <div className="text-emerald-400 font-bold">
              {googleRevenue.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
            </div>
            <div className="text-left md:text-right font-mono text-zinc-200">
              Atribución directa First-Party GCLID
            </div>
          </div>

          {/* AI Row */}
          <div className="p-3 grid grid-cols-1 md:grid-cols-4 items-center gap-2 hover:bg-zinc-900/30 transition-colors">
            <div className="font-semibold text-emerald-300 flex items-center gap-2">
              <Bot className="w-3.5 h-3.5 text-emerald-400" />
              ChatGPT / Motores IA
            </div>
            <div className="text-zinc-300">{aiCount} pedidos</div>
            <div className="text-emerald-400 font-bold">
              {aiRevenue.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
            </div>
            <div className="text-left md:text-right font-mono text-emerald-400 font-semibold flex items-center md:justify-end gap-1">
              <Sparkles className="w-3 h-3" /> Coste 0 € (100% Margen)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
