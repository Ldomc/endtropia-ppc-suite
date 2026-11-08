'use client';

import React, { useMemo } from 'react';
import { OrderAttribution } from '@/types';
import { ShieldAlert, Zap, CreditCard, TrendingDown, Phone, Filter } from 'lucide-react';
import { getCustomerMatch, normalizeDni, normalizePhone, areNamesSubstantiallyDifferent } from '@/lib/customerMatching';
import { FraudRecentAlerts } from './FraudRecentAlerts';

interface FraudAnomalyMonitorProps {
  orders: OrderAttribution[];
  onFilterRisk?: (riskType: 'high_ticket_failed' | 'bursts' | 'all_failed', orderIds?: number[]) => void;
}

export function FraudAnomalyMonitor({ orders, onFilterRisk }: FraudAnomalyMonitorProps) {
  const analysis = useMemo(() => {
    const total = orders.length;
    if (total === 0) return null;

    let failedCount = 0;
    let cancelledCount = 0;
    let failedRevenue = 0;

    orders.forEach(o => {
      const isFailed = o.estado === 'failed' || o.estado === 'cancelled';
      if (isFailed) {
        if (o.estado === 'failed') failedCount++;
        else cancelledCount++;
        failedRevenue += Number(o.revenue) || 0;
      }
    });

    // 1. Rescate Comercial: Clientes con ≥2 fallos y NINGUNA compra completada (sin filtro de importe)
    const commercialRescueClusters: OrderAttribution[][] = [];
    const seenRescueIds = new Set<number>();

    orders.forEach(o => {
      const isFail = o.estado === 'failed' || o.estado === 'cancelled';
      if (isFail && !seenRescueIds.has(o.order_id)) {
        // Encontrar pedidos vinculados estrictamente al mismo cliente (IP, email, teléfono, DNI o titular)
        const sameClientOrders = orders.filter(other => 
          other.order_id === o.order_id || getCustomerMatch(o, other).match
        );

        sameClientOrders.forEach(x => seenRescueIds.add(x.order_id));

        const hasCompleted = sameClientOrders.some(other => other.estado === 'processing' || other.estado === 'completed');
        const failedAttempts = sameClientOrders.filter(other => other.estado === 'failed' || other.estado === 'cancelled').length;
        
        // Candidato a rescate si tiene ≥2 intentos fallidos y no completó ninguna compra
        if (!hasCompleted && failedAttempts >= 2) {
          commercialRescueClusters.push(sameClientOrders);
        }
      }
    });

    // 2. Incidentes de Fricción y Ataques Bot basados en Cantidad de Pedidos / IP
    const incidents: Array<{
      type: 'FRICTION' | 'BOT_ATTACK' | 'IDENTITY_MISMATCH';
      title: string;
      orderIds: number[];
      amount: number;
    }> = [];

    // Ataque Bot / Card Testing: Misma IP con ≥4 intentos fallidos
    const ipGroups: Record<string, OrderAttribution[]> = {};
    orders.forEach(o => {
      const ip = o.customer_ip?.trim();
      if (ip && ip !== '127.0.0.1' && ip !== '::1') {
        if (!ipGroups[ip]) ipGroups[ip] = [];
        ipGroups[ip].push(o);
      }
    });

    Object.entries(ipGroups).forEach(([ip, list]) => {
      const failed = list.filter(o => o.estado === 'failed' || o.estado === 'cancelled');
      if (failed.length >= 4) {
        incidents.push({
          type: 'BOT_ATTACK',
          title: `Ráfaga Misma IP (${ip}): ${failed.length} fallos`,
          orderIds: failed.map(o => o.order_id),
          amount: failed.reduce((sum, o) => sum + (Number(o.revenue) || 0), 0)
        });
      }
    });

    // Fricción Crítica de Clientes: Mismo email con ≥3 fallos consecutivos sin compra
    const emailGroups: Record<string, OrderAttribution[]> = {};
    orders.forEach(o => {
      const em = (o.customer_email || '').trim().toLowerCase();
      if (em) {
        if (!emailGroups[em]) emailGroups[em] = [];
        emailGroups[em].push(o);
      }
    });

    Object.entries(emailGroups).forEach(([email, list]) => {
      const hasCompleted = list.some(o => o.estado === 'processing' || o.estado === 'completed');
      const failed = list.filter(o => o.estado === 'failed' || o.estado === 'cancelled');
      if (!hasCompleted && failed.length >= 3) {
        const orderIds = failed.map(o => o.order_id);
        if (!incidents.some(inc => inc.orderIds.some(id => orderIds.includes(id)))) {
          incidents.push({
            type: 'FRICTION',
            title: `Fricción Cliente (${email}): ${failed.length} reintentos`,
            orderIds,
            amount: failed.reduce((sum, o) => sum + (Number(o.revenue) || 0), 0)
          });
        }
      }
    });

    // 3. Disparidad Crítica de Identidad (Mismo Teléfono o IP con DNIs o Nombres distintos)
    const phoneGroups: Record<string, OrderAttribution[]> = {};
    orders.forEach(o => {
      const p = normalizePhone(o.customer_phone);
      if (p && p.length >= 8) {
        if (!phoneGroups[p]) phoneGroups[p] = [];
        phoneGroups[p].push(o);
      }
    });

    Object.entries(phoneGroups).forEach(([phone, list]) => {
      const dnis = Array.from(new Set(list.map(o => normalizeDni(o.customer_dni)).filter(d => d.length >= 6)));
      const rawNames = Array.from(new Set(list.map(o => (o.customer_name || '').trim()).filter(Boolean)));

      let hasRealConflict = dnis.length > 1;
      if (!hasRealConflict && rawNames.length > 1) {
        for (let i = 0; i < rawNames.length; i++) {
          for (let j = i + 1; j < rawNames.length; j++) {
            if (areNamesSubstantiallyDifferent(rawNames[i], rawNames[j], dnis[0], dnis[1])) {
              hasRealConflict = true;
              break;
            }
          }
          if (hasRealConflict) break;
        }
      }

      if (hasRealConflict) {
        const label = dnis.length > 1 ? `${dnis.length} DNIs distintos` : `${rawNames.length} nombres`;
        incidents.unshift({
          type: 'IDENTITY_MISMATCH',
          title: `Alerta Multi-Identidad (${phone}): ${label}`,
          orderIds: list.map(o => o.order_id),
          amount: list.reduce((sum, o) => sum + (Number(o.revenue) || 0), 0)
        });
      }
    });

    const allIncidentOrderIds = Array.from(new Set(incidents.flatMap(inc => inc.orderIds)));
    const allRescueOrderIds = Array.from(new Set(commercialRescueClusters.flatMap(cl => cl.map(o => o.order_id))));
    const rejectionRate = ((failedCount + cancelledCount) / total) * 100;

    return {
      total,
      failedCount,
      cancelledCount,
      rescueCount: commercialRescueClusters.length,
      failedRevenue,
      incidentsCount: incidents.length,
      allIncidentOrderIds,
      allRescueOrderIds,
      rejectionRate,
      recentAlerts: incidents
    };
  }, [orders]);

  if (!analysis) return null;

  return (
    <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-2xl p-5 space-y-5 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/70 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Centinela Antifraude & Radar de Anomalías
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                100% Auditado por Volumen
              </span>
            </h3>
            <p className="text-xs text-zinc-400">
              Detección por cantidad de pedidos: ráfagas por IP (≥4 fallos), multi-identidad y rescate comercial (≥2 fallos sin compra)
            </p>
          </div>
        </div>

        {onFilterRisk && (
          <button
            onClick={() => onFilterRisk('high_ticket_failed', analysis.allRescueOrderIds)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/40 text-amber-300 border border-amber-800/50 hover:bg-amber-900/60 font-semibold transition-all text-xs"
          >
            <Phone className="w-3.5 h-3.5 text-amber-400" />
            <span>Rescate Comercial ({analysis.rescueCount} clientes)</span>
          </button>
        )}
      </div>

      {/* Grid de 4 KPIs Interactivos */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-zinc-900/50 border border-zinc-800/80 p-3.5 rounded-xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span>Tasa de Rechazo</span>
            <TrendingDown className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white">{analysis.rejectionRate.toFixed(1)}%</div>
          <div className="text-[10px] text-zinc-500 mt-1">{analysis.failedCount + analysis.cancelledCount} fallidos de {analysis.total}</div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800/80 p-3.5 rounded-xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span>Capital No Cobrado</span>
            <CreditCard className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-amber-300">
            {analysis.failedRevenue.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €
          </div>
          <div className="text-[10px] text-zinc-500 mt-1">En pedidos sin completar</div>
        </div>

        <div 
          onClick={() => onFilterRisk && onFilterRisk('high_ticket_failed', analysis.allRescueOrderIds)}
          className="bg-zinc-900/50 border border-zinc-800/80 p-3.5 rounded-xl cursor-pointer hover:border-amber-500/60 hover:bg-zinc-900/80 transition-all group"
        >
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span className="group-hover:text-amber-300 transition-colors">Rescate Comercial</span>
            <Phone className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-bold font-mono text-amber-300">{analysis.rescueCount}</div>
          <div className="text-[10px] text-zinc-500 mt-1 flex items-center justify-between">
            <span>≥2 fallos sin compra</span>
            <span className="text-amber-400 font-semibold group-hover:underline">Filtrar ➔</span>
          </div>
        </div>

        {/* Tarjeta 4: Incidentes & Ráfagas con Filtro Interactivo */}
        <div 
          onClick={() => onFilterRisk && onFilterRisk('bursts', analysis.allIncidentOrderIds)}
          className="bg-gradient-to-br from-indigo-950/40 to-zinc-900/60 border border-indigo-800/50 p-3.5 rounded-xl cursor-pointer hover:border-indigo-400 hover:bg-zinc-900 transition-all group shadow-lg"
        >
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span className="font-semibold text-indigo-300 group-hover:text-white transition-colors">Ráfagas & Fraude IP</span>
            <Zap className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl font-bold font-mono text-white group-hover:text-indigo-300 transition-colors">
            {analysis.incidentsCount}
          </div>
          <div className="text-[10px] text-zinc-400 mt-1 flex items-center justify-between">
            <span>{analysis.allIncidentOrderIds.length} pedidos vinculados</span>
            <span className="text-indigo-300 font-bold flex items-center gap-0.5 group-hover:underline">
              <Filter className="w-2.5 h-2.5" /> Ver en tabla ➔
            </span>
          </div>
        </div>
      </div>

      {/* Incidentes Recientes Auditados: Subcomponente Modular */}
      <FraudRecentAlerts alerts={analysis.recentAlerts} onFilterRisk={onFilterRisk} />
    </div>
  );
}
