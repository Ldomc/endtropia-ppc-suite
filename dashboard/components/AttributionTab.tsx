'use client';

import React, { useState, useMemo } from 'react';
import { OrderAttribution } from '@/types';
import { ShoppingBag, CheckCircle2, Clock, XCircle, ShieldAlert, Zap, Layers, BarChart3 } from 'lucide-react';
import { OrdersTable } from './OrdersTable';
import { IdealoCpaCalculator } from './IdealoCpaCalculator';
import { AttributionKpiCards } from './AttributionKpiCards';
import { FraudAnomalyMonitor } from './FraudAnomalyMonitor';
import { GatewayAnalyticsBar } from './GatewayAnalyticsBar';
import { AttributionFilterBar, DateRangeType } from './AttributionFilterBar';
import { clusterAndSortOrders } from '@/lib/customerMatching';

interface AttributionTabProps {
  orders: OrderAttribution[];
}

export type AttributionSubView = 'orders' | 'fraud' | 'idealo';

export function AttributionTab({ orders }: AttributionTabProps) {
  const [subView, setSubView] = useState<AttributionSubView>('orders');
  const [statusFilter, setStatusFilter] = useState<'paid' | 'all' | 'pending' | 'cancelled' | 'risk'>('paid');
  const [filterOrderIds, setFilterOrderIds] = useState<number[] | null>(null);
  const [burstFilterLabel, setBurstFilterLabel] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRangeType>('30d');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // 1. Filtro por Rango de Fecha
  const dateFilteredOrders = useMemo(() => {
    if (dateRange === 'all') return orders;
    const now = new Date();
    if (dateRange === 'this_month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      return orders.filter(o => new Date(o.created_at).getTime() >= start);
    }
    if (dateRange === 'last_month') {
      const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
      const month = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
      const start = new Date(year, month, 1).getTime();
      const end = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      return orders.filter(o => {
        const t = new Date(o.created_at).getTime();
        return t >= start && t < end;
      });
    }
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return orders.filter(o => new Date(o.created_at).getTime() >= cutoff);
  }, [orders, dateRange]);

  // 2. Filtro por Canal de Origen
  const channelFilteredOrders = useMemo(() => {
    if (channelFilter === 'all') return dateFilteredOrders;
    return dateFilteredOrders.filter(o => {
      const plat = (o.first_platform || '').toLowerCase();
      const lastPlat = (o.last_platform || '').toLowerCase();
      if (channelFilter === 'google') return plat.includes('google') || lastPlat.includes('google');
      if (channelFilter === 'idealo') return plat.includes('idealo') || lastPlat.includes('idealo');
      if (channelFilter === 'ai') return plat.includes('chatgpt') || plat.includes('claude') || lastPlat.includes('chatgpt');
      return plat.includes(channelFilter.toLowerCase());
    });
  }, [dateFilteredOrders, channelFilter]);

  // 3. Filtro por Término de Búsqueda
  const searchedOrders = useMemo(() => {
    if (!searchTerm.trim()) return channelFilteredOrders;
    const q = searchTerm.toLowerCase().replace('#', '');
    return channelFilteredOrders.filter(o => 
      String(o.order_id).includes(q) ||
      (o.first_platform || '').toLowerCase().includes(q) ||
      (o.last_platform || '').toLowerCase().includes(q) ||
      (o.customer_name || '').toLowerCase().includes(q) ||
      (o.customer_email || '').toLowerCase().includes(q) ||
      (o.customer_phone || '').includes(q)
    );
  }, [channelFilteredOrders, searchTerm]);

  // 4. Partición por Estado
  const paidOrders = useMemo(() => searchedOrders.filter(o => {
    const s = (o.estado || '').toLowerCase();
    return s === 'processing' || s === 'completed';
  }), [searchedOrders]);

  const pendingOrders = useMemo(() => searchedOrders.filter(o => {
    const s = (o.estado || '').toLowerCase();
    return s === 'pending' || s === 'on-hold';
  }), [searchedOrders]);

  const cancelledOrders = useMemo(() => searchedOrders.filter(o => {
    const s = (o.estado || '').toLowerCase();
    return s === 'cancelled' || s === 'refunded' || s === 'failed';
  }), [searchedOrders]);

  // Riesgo / Fraude calibrado por volumen
  const riskOrders = useMemo(() => {
    const clientFailedMap = new Map<string, number>();
    const ipFailedMap = new Map<string, number>();

    dateFilteredOrders.forEach(o => {
      const s = (o.estado || '').toLowerCase();
      if (s === 'failed' || s === 'cancelled') {
        const em = (o.customer_email || '').trim().toLowerCase();
        const ph = (o.customer_phone || '').replace(/\D/g, '').slice(-9);
        const key = em || ph || '';
        if (key) clientFailedMap.set(key, (clientFailedMap.get(key) || 0) + 1);

        const ip = (o.customer_ip || '').trim();
        if (ip && ip !== '127.0.0.1') ipFailedMap.set(ip, (ipFailedMap.get(ip) || 0) + 1);
      }
    });

    return searchedOrders.filter(o => {
      const s = (o.estado || '').toLowerCase();
      if (s === 'failed') return true;
      if (s === 'cancelled') {
        const em = (o.customer_email || '').trim().toLowerCase();
        const ph = (o.customer_phone || '').replace(/\D/g, '').slice(-9);
        const key = em || ph || '';
        const ip = (o.customer_ip || '').trim();
        if (key && (clientFailedMap.get(key) || 0) >= 2) return true;
        if (ip && (ipFailedMap.get(ip) || 0) >= 3) return true;
      }
      return false;
    });
  }, [searchedOrders, dateFilteredOrders]);

  // Selección de pedidos mostrados
  const displayedOrders = useMemo(() => {
    let list: OrderAttribution[];
    if (filterOrderIds && filterOrderIds.length > 0) {
      list = searchedOrders.filter(o => filterOrderIds.includes(o.order_id));
      return clusterAndSortOrders(list);
    }
    if (statusFilter === 'paid') return paidOrders;
    if (statusFilter === 'pending') return pendingOrders;
    if (statusFilter === 'cancelled') return cancelledOrders;
    if (statusFilter === 'risk') {
      return clusterAndSortOrders(riskOrders);
    }
    return searchedOrders;
  }, [filterOrderIds, statusFilter, searchedOrders, paidOrders, pendingOrders, cancelledOrders, riskOrders]);

  const handleFilterRisk = (riskType: 'high_ticket_failed' | 'bursts' | 'all_failed', orderIds?: number[]) => {
    if (orderIds && orderIds.length > 0) {
      setFilterOrderIds(orderIds);
      setBurstFilterLabel(riskType === 'bursts' ? `Ráfagas IP (${orderIds.length})` : `Rescate Comercial (${orderIds.length})`);
    } else {
      setFilterOrderIds(null);
      setBurstFilterLabel(null);
      setStatusFilter('risk');
    }
    const tableEl = document.getElementById('orders-table-section');
    if (tableEl) tableEl.scrollIntoView({ behavior: 'smooth' });
  };

  const clearFilterOrderIds = () => {
    setFilterOrderIds(null);
    setBurstFilterLabel(null);
    setStatusFilter('all');
  };

  const paidRevenue = paidOrders.reduce((sum, o) => sum + (Number(o.revenue) || 0), 0);
  const aiPaidOrders = paidOrders.filter(o => (o.first_platform || '').toLowerCase().includes('chatgpt')).length;

  return (
    <div className="space-y-6">
      {/* 1. Barra de Filtros Fecha y Canal */}
      <AttributionFilterBar
        dateRange={dateRange}
        setDateRange={setDateRange}
        channelFilter={channelFilter}
        setChannelFilter={setChannelFilter}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      {/* 2. Tarjetas KPI Globales */}
      <AttributionKpiCards
        paidRevenue={paidRevenue}
        paidCount={paidOrders.length}
        totalCount={searchedOrders.length}
        aiPaidCount={aiPaidOrders}
      />

      {/* 3. Selector de Sub-Vistas (Orden de la Interfaz) */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-1.5 bg-zinc-950/80 border border-zinc-800/80 rounded-2xl shadow-lg">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSubView('orders')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subView === 'orders'
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/80 shadow-md shadow-emerald-950/40'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
            <span>Pedidos & Atribución</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-900 text-zinc-300 border border-zinc-700/40">
              {paidOrders.length}
            </span>
          </button>

          <button
            onClick={() => setSubView('fraud')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subView === 'fraud'
                ? 'bg-rose-950 text-rose-300 border border-rose-700/80 shadow-md shadow-rose-950/40'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            <span>Centinela Antifraude</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-950/80 text-rose-300 border border-rose-800/60">
              {riskOrders.length}
            </span>
          </button>

          <button
            onClick={() => setSubView('idealo')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subView === 'idealo'
                ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/80 shadow-md shadow-indigo-950/40'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Inteligencia Idealo & PPC</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-zinc-500 text-[11px] pr-3 font-mono">
          <Layers className="w-3.5 h-3.5 text-zinc-400" />
          <span>Vista activa: {subView === 'orders' ? 'Ventas & Pasarelas' : subView === 'fraud' ? 'Radar Forense' : 'Calculadora de Asistencia'}</span>
        </div>
      </div>

      {/* 4. Contenido Modular Dinámico según la Sub-Vista */}
      {subView === 'orders' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <GatewayAnalyticsBar orders={dateFilteredOrders} />
          {renderOrdersTable()}
        </div>
      )}

      {subView === 'fraud' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <FraudAnomalyMonitor
            orders={dateFilteredOrders}
            onFilterRisk={handleFilterRisk}
          />
          {renderOrdersTable()}
        </div>
      )}

      {subView === 'idealo' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <IdealoCpaCalculator orders={dateFilteredOrders} />
        </div>
      )}
    </div>
  );

  function renderOrdersTable() {
    return (
      <div id="orders-table-section" className="border border-zinc-800/80 rounded-2xl overflow-hidden bg-zinc-950/60 shadow-xl">
        <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Registro de Pedidos y Atribución First-Party</h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-zinc-900 border border-zinc-800 p-1 rounded-xl text-xs">
            {filterOrderIds && (
              <button
                onClick={clearFilterOrderIds}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold bg-indigo-950 text-indigo-300 border border-indigo-500 shadow-sm transition-all"
              >
                <Zap className="w-3.5 h-3.5 text-indigo-400" />
                <span>{burstFilterLabel || 'Filtrados'} ✕ Quitar</span>
              </button>
            )}

            <button
              onClick={() => { clearFilterOrderIds(); setStatusFilter('paid'); }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                statusFilter === 'paid' && !filterOrderIds
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 shadow-sm' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>Compras ({paidOrders.length})</span>
            </button>
            <button
              onClick={() => { clearFilterOrderIds(); setStatusFilter('all'); }}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                statusFilter === 'all' && !filterOrderIds ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Todos ({searchedOrders.length})
            </button>
            <button
              onClick={() => { clearFilterOrderIds(); setStatusFilter('pending'); }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${
                statusFilter === 'pending' && !filterOrderIds ? 'bg-amber-950/60 text-amber-300 border border-amber-900/40' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Clock className="w-3 h-3 text-amber-400" />
              <span>Pendientes ({pendingOrders.length})</span>
            </button>
            <button
              onClick={() => { clearFilterOrderIds(); setStatusFilter('cancelled'); }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${
                statusFilter === 'cancelled' && !filterOrderIds ? 'bg-rose-950/60 text-rose-300 border border-rose-900/40' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <XCircle className="w-3 h-3 text-rose-400" />
              <span>Cancelados ({cancelledOrders.length})</span>
            </button>
            <button
              onClick={() => { clearFilterOrderIds(); setStatusFilter('risk'); }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${
                statusFilter === 'risk' && !filterOrderIds
                  ? 'bg-rose-950/90 text-rose-300 border border-rose-700 shadow-sm font-bold' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ShieldAlert className="w-3 h-3 text-rose-400" />
              <span>Riesgo / Fraude ({riskOrders.length})</span>
            </button>
          </div>
        </div>

        <OrdersTable 
          orders={displayedOrders.slice(0, 100)} 
          allOrders={dateFilteredOrders} 
        />
      </div>
    );
  }
}
