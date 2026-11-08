'use client';

import React from 'react';
import { OrderAttribution } from '@/types';
import { ShoppingBag, CheckCircle2, Clock, XCircle, ShieldAlert, Zap, CreditCard } from 'lucide-react';
import { OrdersTable } from './OrdersTable';

interface OrdersTableSectionProps {
  displayedOrders: OrderAttribution[];
  allOrders: OrderAttribution[];
  statusFilter: 'paid' | 'all' | 'pending' | 'cancelled' | 'risk';
  setStatusFilter: (status: 'paid' | 'all' | 'pending' | 'cancelled' | 'risk') => void;
  filterOrderIds: number[] | null;
  clearFilters: () => void;
  burstFilterLabel: string | null;
  gatewayFilter: string | null;
  setGatewayFilter: (gw: string | null) => void;
  paidCount: number;
  allCount: number;
  pendingCount: number;
  cancelledCount: number;
  riskCount: number;
}

export function OrdersTableSection({
  displayedOrders,
  allOrders,
  statusFilter,
  setStatusFilter,
  filterOrderIds,
  clearFilters,
  burstFilterLabel,
  gatewayFilter,
  setGatewayFilter,
  paidCount,
  allCount,
  pendingCount,
  cancelledCount,
  riskCount,
}: OrdersTableSectionProps) {
  return (
    <div id="orders-table-section" className="border border-zinc-800/80 rounded-2xl overflow-hidden bg-zinc-950/60 shadow-xl">
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Registro de Pedidos y Atribución First-Party</h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-zinc-900 border border-zinc-800 p-1 rounded-xl text-xs">
          {gatewayFilter && (
            <button
              onClick={() => setGatewayFilter(null)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold bg-indigo-950 text-indigo-300 border border-indigo-500 shadow-sm transition-all"
              title="Quitar filtro de pasarela"
            >
              <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
              <span>{gatewayFilter} ✕ Quitar</span>
            </button>
          )}

          {filterOrderIds && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold bg-indigo-950 text-indigo-300 border border-indigo-500 shadow-sm transition-all"
            >
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              <span>{burstFilterLabel || 'Filtrados'} ✕ Quitar</span>
            </button>
          )}

          <button
            onClick={() => setStatusFilter('paid')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              statusFilter === 'paid' && !filterOrderIds
                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 shadow-sm' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Compras ({paidCount})</span>
          </button>
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              statusFilter === 'all' && !filterOrderIds ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Todos ({allCount})
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${
              statusFilter === 'pending' && !filterOrderIds ? 'bg-amber-950/60 text-amber-300 border border-amber-900/40' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Clock className="w-3 h-3 text-amber-400" />
            <span>Pendientes ({pendingCount})</span>
          </button>
          <button
            onClick={() => setStatusFilter('cancelled')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${
              statusFilter === 'cancelled' && !filterOrderIds ? 'bg-rose-950/60 text-rose-300 border border-rose-900/40' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <XCircle className="w-3 h-3 text-rose-400" />
            <span>Cancelados ({cancelledCount})</span>
          </button>
          <button
            onClick={() => setStatusFilter('risk')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${
              statusFilter === 'risk' && !filterOrderIds
                ? 'bg-rose-950/90 text-rose-300 border border-rose-700 shadow-sm font-bold' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3 h-3 text-rose-400" />
            <span>Riesgo / Fraude ({riskCount})</span>
          </button>
        </div>
      </div>

      <OrdersTable 
        orders={displayedOrders.slice(0, 100)} 
        allOrders={allOrders} 
      />
    </div>
  );
}

