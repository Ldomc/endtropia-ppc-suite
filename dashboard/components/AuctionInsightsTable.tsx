'use client';

import React from 'react';
import { AuctionInsightItem } from '@/types';
import { TrendingUp } from 'lucide-react';

interface AuctionInsightsTableProps {
  auctionInsights: AuctionInsightItem[];
}

export function AuctionInsightsTable({ auctionInsights }: AuctionInsightsTableProps) {
  return (
    <div className="border border-zinc-800/80 rounded-2xl overflow-hidden bg-zinc-950/60 shadow-xl">
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Inteligencia Competitiva (Auction Insights)</h3>
        </div>
        <span className="text-[11px] text-zinc-500 font-mono">Subasta SEM Movilines</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/20 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
              <th className="py-2.5 px-3">Competidor</th>
              <th className="py-2.5 px-3 text-right">Cuota Imp.</th>
              <th className="py-2.5 px-3 text-right">Solapamiento</th>
              <th className="py-2.5 px-3 text-right">Superación</th>
              <th className="py-2.5 px-3 text-right">Top Page</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
            {auctionInsights.map((auc) => {
              const isSelf = auc.competitorDomain.includes('Tú') || auc.competitorDomain.includes('movilines');
              return (
                <tr key={auc.id} className={isSelf ? 'bg-indigo-950/20 font-semibold text-indigo-200' : 'hover:bg-zinc-900/30'}>
                  <td className="py-2.5 px-3 font-mono">{auc.competitorDomain}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-white">{auc.impressionShare.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-right text-zinc-400">{auc.overlapRate.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-right text-emerald-400">{auc.outrankingShare.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-right text-zinc-400">{auc.topOfPageRate.toFixed(1)}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

