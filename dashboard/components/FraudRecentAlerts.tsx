'use client';

import React, { useState } from 'react';
import { Clock, Bot, UserX, Zap, ChevronDown, ChevronUp, Filter } from 'lucide-react';

export interface FraudAlertItem {
  type: 'FRICTION' | 'BOT_ATTACK' | 'IDENTITY_MISMATCH';
  title: string;
  orderIds: number[];
  amount: number;
}

interface FraudRecentAlertsProps {
  alerts: FraudAlertItem[];
  onFilterRisk?: (riskType: 'high_ticket_failed' | 'bursts' | 'all_failed', orderIds?: number[]) => void;
}

export function FraudRecentAlerts({ alerts, onFilterRisk }: FraudRecentAlertsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'ALL' | 'IDENTITY_MISMATCH' | 'BOT_ATTACK' | 'FRICTION'>('ALL');

  if (alerts.length === 0) return null;

  const identityCount = alerts.filter((a) => a.type === 'IDENTITY_MISMATCH').length;
  const botCount = alerts.filter((a) => a.type === 'BOT_ATTACK').length;
  const frictionCount = alerts.filter((a) => a.type === 'FRICTION').length;

  const filteredAlerts =
    activeCategory === 'ALL'
      ? alerts
      : alerts.filter((a) => a.type === activeCategory);

  const displayedAlerts = isExpanded ? filteredAlerts : filteredAlerts.slice(0, 4);

  const handleFilterAllFiltered = () => {
    if (onFilterRisk) {
      const allIds = Array.from(new Set(filteredAlerts.flatMap((a) => a.orderIds)));
      onFilterRisk('bursts', allIds);
    }
  };

  return (
    <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-xl p-3.5 space-y-3 font-sans">
      {/* Header con Pestañas de Categoría */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <span>Incidentes Auditados ({alerts.length})</span>
          <span className="text-[10px] text-zinc-500 font-mono font-normal">
            (Haz clic en cualquiera para aislarlo en la tabla)
          </span>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1 bg-zinc-950/80 p-0.5 rounded-lg border border-zinc-800 text-[10px] font-sans">
          <button
            onClick={() => setActiveCategory('ALL')}
            className={`px-2 py-0.5 rounded transition-colors ${
              activeCategory === 'ALL'
                ? 'bg-zinc-800 text-white font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Todos ({alerts.length})
          </button>
          {identityCount > 0 && (
            <button
              onClick={() => setActiveCategory('IDENTITY_MISMATCH')}
              className={`px-2 py-0.5 rounded flex items-center gap-1 transition-colors ${
                activeCategory === 'IDENTITY_MISMATCH'
                  ? 'bg-amber-950 text-amber-300 border border-amber-800/60 font-bold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <UserX className="w-2.5 h-2.5 text-amber-400" />
              Multi-Identidad ({identityCount})
            </button>
          )}
          {botCount > 0 && (
            <button
              onClick={() => setActiveCategory('BOT_ATTACK')}
              className={`px-2 py-0.5 rounded flex items-center gap-1 transition-colors ${
                activeCategory === 'BOT_ATTACK'
                  ? 'bg-rose-950 text-rose-300 border border-rose-800/60 font-bold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Bot className="w-2.5 h-2.5 text-rose-400" />
              Ráfagas IP ({botCount})
            </button>
          )}
          {frictionCount > 0 && (
            <button
              onClick={() => setActiveCategory('FRICTION')}
              className={`px-2 py-0.5 rounded flex items-center gap-1 transition-colors ${
                activeCategory === 'FRICTION'
                  ? 'bg-indigo-950 text-indigo-300 border border-indigo-800/60 font-bold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Zap className="w-2.5 h-2.5 text-indigo-400" />
              Fricción ({frictionCount})
            </button>
          )}
        </div>
      </div>

      {/* Grid de Tarjetas de Incidente */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
        {displayedAlerts.map((item, idx) => (
          <div
            key={idx}
            onClick={() => onFilterRisk && onFilterRisk('bursts', item.orderIds)}
            className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/70 hover:border-indigo-500/60 hover:bg-zinc-900/60 cursor-pointer transition-all group shadow-sm"
          >
            <div className="flex items-center gap-2 truncate">
              {item.type === 'BOT_ATTACK' ? (
                <Bot className="w-4 h-4 text-rose-400 shrink-0" />
              ) : item.type === 'IDENTITY_MISMATCH' ? (
                <UserX className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <Zap className="w-4 h-4 text-indigo-400 shrink-0" />
              )}
              <div className="truncate">
                <div className="text-white font-bold text-xs font-sans group-hover:text-indigo-300 transition-colors truncate">
                  {item.title}
                </div>
                <div className="text-zinc-500 text-[10px] font-mono">
                  {item.orderIds.length} pedidos: {item.orderIds.slice(0, 3).map((id) => `#${id}`).join(', ')}
                  {item.orderIds.length > 3 ? '...' : ''}
                </div>
              </div>
            </div>
            <div className="text-right shrink-0 ml-2">
              <span className="text-amber-300 font-bold font-mono text-xs block">
                {item.amount.toFixed(0)} €
              </span>
              <span className="text-[9px] text-zinc-500 group-hover:text-indigo-300 flex items-center justify-end gap-0.5">
                Ver ➔
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Barra Inferior: Expandir / Colapsar y Filtrar Todos */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-zinc-800/50 text-xs">
        {filteredAlerts.length > 4 ? (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors py-1 px-2 rounded-lg hover:bg-indigo-950/40"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Mostrar menos (ver 4)</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Ver los {filteredAlerts.length - 4} incidentes restantes ({filteredAlerts.length} total)</span>
              </>
            )}
          </button>
        ) : (
          <span className="text-[10px] text-zinc-500">
            Mostrando los {filteredAlerts.length} incidentes de esta categoría
          </span>
        )}

        <button
          onClick={handleFilterAllFiltered}
          className="flex items-center gap-1 text-[10px] font-bold text-zinc-400 hover:text-white bg-zinc-800/60 hover:bg-zinc-800 py-1 px-2.5 rounded-lg border border-zinc-700/50 transition-colors"
          title="Filtra la tabla de abajo con todos los pedidos involucrados en estos incidentes"
        >
          <Filter className="w-2.5 h-2.5 text-indigo-400" />
          <span>Filtrar todos en la tabla ({filteredAlerts.reduce((sum, a) => sum + a.orderIds.length, 0)} pedidos)</span>
        </button>
      </div>
    </div>
  );
}
