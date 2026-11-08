'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { OrderAttribution, CampaignMetric, ChannelExpense } from '@/types';
import { DollarSign, TrendingUp, ShoppingBag, Percent, Calendar } from 'lucide-react';
import { MultichannelPnLTable } from './MultichannelPnLTable';
import { GatewayAnnualBreakdown } from './GatewayAnnualBreakdown';
import { NewInvoiceModal } from './NewInvoiceModal';

interface ExecutiveAnnualTabProps {
  orders: OrderAttribution[];
  campaigns: CampaignMetric[];
  clientId?: string;
}

export function ExecutiveAnnualTab({ orders, campaigns, clientId = 'e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a' }: ExecutiveAnnualTabProps) {
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'q1' | 'q2' | 'q3' | 'q4'>('all');
  const [expenses, setExpenses] = useState<ChannelExpense[]>([]);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  const loadExpenses = useCallback(async () => {
    try {
      const res = await fetch(`/api/expenses?clientId=${clientId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.expenses) setExpenses(data.expenses);
      }
    } catch (e) {
      console.error('Error loading expenses:', e);
    }
  }, [clientId]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  // Filtrar pedidos por año y trimestre
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (!o.created_at) return false;
      const d = new Date(o.created_at);
      if (d.getFullYear() !== selectedYear) return false;

      const m = d.getMonth() + 1; // 1-12
      if (selectedPeriod === 'q1') return m >= 1 && m <= 3;
      if (selectedPeriod === 'q2') return m >= 4 && m <= 6;
      if (selectedPeriod === 'q3') return m >= 7 && m <= 9;
      if (selectedPeriod === 'q4') return m >= 10 && m <= 12;
      return true;
    });
  }, [orders, selectedYear, selectedPeriod]);

  // KPIs Globales Consolidados
  const { totalRevenue, paidOrdersCount, totalSpend, mer, blendedCpa } = useMemo(() => {
    let rev = 0;
    let count = 0;

    filteredOrders.forEach(o => {
      if (o.estado === 'processing' || o.estado === 'completed') {
        rev += Number(o.revenue) || 0;
        count++;
      }
    });

    const adsCost = campaigns.reduce((sum, c) => sum + (Number(c.cost) || 0), 0);
    const invoiceCost = expenses.reduce((sum, e) => sum + (Number(e.cost_eur) || 0), 0);
    const spend = adsCost + invoiceCost;

    const merValue = spend > 0 ? rev / spend : 0;
    const cpaValue = count > 0 && spend > 0 ? spend / count : 0;

    return {
      totalRevenue: rev,
      paidOrdersCount: count,
      totalSpend: spend,
      mer: merValue,
      blendedCpa: cpaValue
    };
  }, [filteredOrders, campaigns, expenses]);

  return (
    <div className="space-y-6">
      {/* Selector de Periodo Temporal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-950/70 border border-zinc-800/80 p-3.5 rounded-2xl">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-white">Periodo de Análisis P&L:</span>
          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 p-0.5 rounded-xl text-xs font-mono">
            {[2026, 2025].map(y => (
              <button
                key={y}
                onClick={() => setSelectedYear(y)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  selectedYear === y ? 'bg-amber-500 text-black shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {y}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 p-1 rounded-xl text-xs font-mono">
          {[
            { id: 'all', label: 'Año Completo' },
            { id: 'q1', label: 'Q1 (Ene-Mar)' },
            { id: 'q2', label: 'Q2 (Abr-Jun)' },
            { id: 'q3', label: 'Q3 (Jul-Sep)' },
            { id: 'q4', label: 'Q4 (Oct-Dic)' }
          ].map(p => (
            <button
              key={p.id}
              onClick={() => setSelectedPeriod(p.id as typeof selectedPeriod)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                selectedPeriod === p.id ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de 4 KPIs Financieros Consolidados */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-zinc-950/70 border border-zinc-800/80 p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>Facturación WooCommerce</span>
            <ShoppingBag className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {totalRevenue.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
          </div>
          <div className="text-[10px] text-zinc-500">{paidOrdersCount} compras cobradas</div>
        </div>

        <div className="bg-zinc-950/70 border border-zinc-800/80 p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>Inversión Blended Total</span>
            <DollarSign className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-indigo-300">
            {totalSpend.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
          </div>
          <div className="text-[10px] text-zinc-500">Google Ads + Facturas Marketplaces</div>
        </div>

        <div className="bg-gradient-to-br from-amber-950/30 to-zinc-950 border border-amber-800/40 p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span className="font-semibold text-amber-300">MER Global (ROAS Total)</span>
            <Percent className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400">
            {mer > 0 ? `${mer.toFixed(1)}x` : '—'}
          </div>
          <div className="text-[10px] text-zinc-400">Facturación / Inversión Total</div>
        </div>

        <div className="bg-zinc-950/70 border border-zinc-800/80 p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>CPA Blended Consolidado</span>
            <TrendingUp className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {blendedCpa > 0 ? `${blendedCpa.toFixed(2)} €` : '—'}
          </div>
          <div className="text-[10px] text-zinc-500">Coste medio por compra en tienda</div>
        </div>
      </div>

      {/* Tabla Multicanal & Facturas de Marketplaces */}
      <MultichannelPnLTable
        orders={filteredOrders}
        campaigns={campaigns}
        expenses={expenses}
        onAddInvoice={() => setIsInvoiceModalOpen(true)}
      />

      {/* Radiografía Anual de Pasarelas & Coste Bancario */}
      <GatewayAnnualBreakdown orders={filteredOrders} />

      {/* Modal para añadir facturas mensuales de cualquier Marketplace */}
      <NewInvoiceModal
        isOpen={isInvoiceModalOpen}
        clientId={clientId}
        onClose={() => setIsInvoiceModalOpen(false)}
        onSaved={loadExpenses}
      />
    </div>
  );
}
