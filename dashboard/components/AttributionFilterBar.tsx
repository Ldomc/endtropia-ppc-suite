'use client';

import React from 'react';
import { Calendar, Filter, Search } from 'lucide-react';

export type DateRangeType = '7d' | '30d' | '90d' | 'this_month' | 'last_month' | 'all';

interface AttributionFilterBarProps {
  dateRange: DateRangeType;
  setDateRange: (range: DateRangeType) => void;
  channelFilter: string;
  setChannelFilter: (channel: string) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

export function AttributionFilterBar({
  dateRange,
  setDateRange,
  channelFilter,
  setChannelFilter,
  searchTerm,
  setSearchTerm,
}: AttributionFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-900/60 border border-zinc-800 p-3 rounded-2xl shadow-lg">
      <div className="flex flex-wrap items-center gap-2">
        {/* Temporal Filter with Months */}
        <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 p-1 rounded-xl text-xs">
          <Calendar className="w-3.5 h-3.5 text-zinc-400 ml-1.5 mr-0.5" />
          {(
            [
              { id: '7d', label: '7d' },
              { id: '30d', label: '30d' },
              { id: '90d', label: '90d' },
              { id: 'this_month', label: 'Este Mes' },
              { id: 'last_month', label: 'Mes Ant.' },
              { id: 'all', label: 'Todo' },
            ] as const
          ).map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setDateRange(id)}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                dateRange === id ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Channel Selector */}
        <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 p-1 rounded-xl text-xs">
          <Filter className="w-3.5 h-3.5 text-zinc-400 ml-1.5 mr-0.5" />
          {[
            { id: 'all', label: 'Todos' },
            { id: 'google', label: 'Google Ads / Org' },
            { id: 'idealo', label: 'Idealo' },
            { id: 'ai', label: 'ChatGPT / IA' },
          ].map((ch) => (
            <button
              key={ch.id}
              onClick={() => setChannelFilter(ch.id)}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                channelFilter === ch.id ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {ch.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Order ID */}
      <div className="relative min-w-[200px]">
        <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar por #pedido o canal..."
          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
        />
      </div>
    </div>
  );
}

