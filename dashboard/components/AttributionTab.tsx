'use client';

import React, { useState, useMemo } from 'react';
import { OrderAttribution } from '@/types';
import { ShoppingBag, ShieldAlert, Layers, BarChart3 } from 'lucide-react';
import { IdealoCpaCalculator } from './IdealoCpaCalculator';
import { AttributionKpiCards } from './AttributionKpiCards';
import { FraudAnomalyMonitor } from './FraudAnomalyMonitor';
import { GatewayAnalyticsBar, normalizeGatewayTitle } from './GatewayAnalyticsBar';
import { AttributionFilterBar, DateRangeType } from './AttributionFilterBar';
import { OrdersTableSection } from './OrdersTableSection';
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
  const [gatewayFilter, setGatewayFilter] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRangeType>('30d');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // 1. Filtro por Fecha y Canal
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
    const cutoff = Date.now() - days * 86400000;
    return orders.filter(o => new Date(o.created_at).getTime() >= cutoff);
  }, [orders, dateRange]);

  const channelFilteredOrders = useMemo(() => {
    if (channelFilter === 'all') return dateFilteredOrders;
    return dateFilteredOrders.filter(o => {
      const p = `${o.first_platform || ''} ${o.last_platform || ''}`.toLowerCase();
      if (channelFilter === 'google') return p.includes('google');
      if (channelFilter === 'idealo') return p.includes('idealo');
      if (channelFilter === 'ai') return p.includes('chatgpt') || p.includes('claude');
      return p.includes(channelFilter.toLowerCase());
    });
  }, [dateFilteredOrders, channelFilter]);

  // 3. Filtro por Búsqueda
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

  // Riesgo / Fraude
  const riskOrders = useMemo(() => {
    const clientFailed = new Map<string, number>();
    const ipFailed = new Map<string, number>();

    dateFilteredOrders.forEach(o => {
      const s = (o.estado || '').toLowerCase();
      if (s === 'failed' || s === 'cancelled') {
        const k = (o.customer_email || '').trim().toLowerCase() || (o.customer_phone || '').replace(/\D/g, '').slice(-9);
        if (k) clientFailed.set(k, (clientFailed.get(k) || 0) + 1);
        const ip = (o.customer_ip || '').trim();
        if (ip && ip !== '127.0.0.1') ipFailed.set(ip, (ipFailed.get(ip) || 0) + 1);
      }
    });

    return searchedOrders.filter(o => {
      const s = (o.estado || '').toLowerCase();
      if (s === 'failed') return true;
      if (s === 'cancelled') {
        const k = (o.customer_email || '').trim().toLowerCase() || (o.customer_phone || '').replace(/\D/g, '').slice(-9);
        const ip = (o.customer_ip || '').trim();
        if (k && (clientFailed.get(k) || 0) >= 2) return true;
        if (ip && (ipFailed.get(ip) || 0) >= 3) return true;
      }
      return false;
    });
  }, [searchedOrders, dateFilteredOrders]);

  // Pedidos Mostrados con Soporte para Filtro de Pasarela
  const displayedOrders = useMemo(() => {
    let list = searchedOrders;
    if (gatewayFilter) {
      list = list.filter(o => normalizeGatewayTitle(o) === gatewayFilter);
    }
    if (filterOrderIds && filterOrderIds.length > 0) {
      return clusterAndSortOrders(list.filter(o => filterOrderIds.includes(o.order_id)));
    }
    if (statusFilter === 'paid') {
      return list.filter(o => {
        const s = (o.estado || '').toLowerCase();
        return s === 'processing' || s === 'completed';
      });
    }
    if (statusFilter === 'pending') {
      return list.filter(o => {
        const s = (o.estado || '').toLowerCase();
        return s === 'pending' || s === 'on-hold';
      });
    }
    if (statusFilter === 'cancelled') {
      return list.filter(o => {
        const s = (o.estado || '').toLowerCase();
        return s === 'cancelled' || s === 'refunded' || s === 'failed';
      });
    }
    if (statusFilter === 'risk') {
      return clusterAndSortOrders(list.filter(o => riskOrders.some(r => r.order_id === o.order_id)));
    }
    return list;
  }, [searchedOrders, gatewayFilter, filterOrderIds, statusFilter, riskOrders]);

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

  const clearFilters = () => {
    setFilterOrderIds(null);
    setBurstFilterLabel(null);
    setGatewayFilter(null);
    setStatusFilter('all');
  };

  const paidRevenue = paidOrders.reduce((sum, o) => sum + (Number(o.revenue) || 0), 0);
  const aiPaidOrders = paidOrders.filter(o => (o.first_platform || '').toLowerCase().includes('chatgpt')).length;

  return (
    <div className="space-y-6">
      <AttributionFilterBar
        dateRange={dateRange}
        setDateRange={setDateRange}
        channelFilter={channelFilter}
        setChannelFilter={setChannelFilter}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      <AttributionKpiCards
        paidRevenue={paidRevenue}
        paidCount={paidOrders.length}
        totalCount={searchedOrders.length}
        aiPaidCount={aiPaidOrders}
      />

      {/* Selector de Sub-Vistas */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-zinc-950/70 p-1.5 rounded-2xl border border-zinc-800">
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
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/60">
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

      {subView === 'orders' && (
        <GatewayAnalyticsBar 
          orders={dateFilteredOrders} 
          selectedGateway={gatewayFilter}
          onSelectGateway={setGatewayFilter}
        />
      )}

      {subView === 'fraud' && (
        <FraudAnomalyMonitor
          orders={dateFilteredOrders}
          onFilterRisk={handleFilterRisk}
        />
      )}

      {subView === 'idealo' && (
        <IdealoCpaCalculator orders={dateFilteredOrders} />
      )}

      {subView !== 'idealo' && (
        <OrdersTableSection
          displayedOrders={displayedOrders}
          allOrders={dateFilteredOrders}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          filterOrderIds={filterOrderIds}
          clearFilters={clearFilters}
          burstFilterLabel={burstFilterLabel}
          gatewayFilter={gatewayFilter}
          setGatewayFilter={setGatewayFilter}
          paidCount={paidOrders.length}
          allCount={searchedOrders.length}
          pendingCount={pendingOrders.length}
          cancelledCount={cancelledOrders.length}
          riskCount={riskOrders.length}
        />
      )}
    </div>
  );
}
