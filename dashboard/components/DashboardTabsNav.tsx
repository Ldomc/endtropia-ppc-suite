'use client';

import React from 'react';
import { ShieldAlert, KeyRound, Layers, BarChart3, ShoppingBag, TrendingUp } from 'lucide-react';

export type TabType = 'audit' | 'keywords' | 'assets' | 'campaigns' | 'attribution' | 'pnl';

interface DashboardTabsNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  termsCount: number;
  keywordsCount: number;
  assetsCount: number;
  campaignsCount: number;
  ordersCount: number;
}

export function DashboardTabsNav({
  activeTab,
  onChangeTab,
  termsCount,
  keywordsCount,
  assetsCount,
  campaignsCount,
  ordersCount
}: DashboardTabsNavProps) {
  return (
    <div className="flex border-b border-zinc-800 gap-2 overflow-x-auto pb-px">
      <button
        onClick={() => onChangeTab('audit')}
        className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${
          activeTab === 'audit' ? 'border-rose-500 text-rose-400 bg-rose-500/5' : 'border-transparent text-zinc-400 hover:text-white'
        }`}
      >
        <ShieldAlert className="w-4 h-4" />
        <span>Auditoría & Ganadoras ({termsCount})</span>
      </button>

      <button
        onClick={() => onChangeTab('keywords')}
        className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${
          activeTab === 'keywords' ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' : 'border-transparent text-zinc-400 hover:text-white'
        }`}
      >
        <KeyRound className="w-4 h-4" />
        <span>Palabras Clave ({keywordsCount})</span>
      </button>

      <button
        onClick={() => onChangeTab('assets')}
        className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${
          activeTab === 'assets' ? 'border-purple-500 text-purple-400 bg-purple-500/5' : 'border-transparent text-zinc-400 hover:text-white'
        }`}
      >
        <Layers className="w-4 h-4" />
        <span>Recursos & Objetivos ({assetsCount})</span>
      </button>

      <button
        onClick={() => onChangeTab('campaigns')}
        className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${
          activeTab === 'campaigns' ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' : 'border-transparent text-zinc-400 hover:text-white'
        }`}
      >
        <BarChart3 className="w-4 h-4" />
        <span>Campañas ({campaignsCount})</span>
      </button>

      <button
        onClick={() => onChangeTab('attribution')}
        className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${
          activeTab === 'attribution' ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' : 'border-transparent text-zinc-400 hover:text-white'
        }`}
      >
        <ShoppingBag className="w-4 h-4" />
        <span>Atribución & Ventas ({ordersCount})</span>
      </button>

      <button
        onClick={() => onChangeTab('pnl')}
        className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${
          activeTab === 'pnl' ? 'border-amber-500 text-amber-400 bg-amber-500/5' : 'border-transparent text-zinc-400 hover:text-white'
        }`}
      >
        <TrendingUp className="w-4 h-4" />
        <span>P&L Anual & Marketplaces</span>
      </button>
    </div>
  );
}

