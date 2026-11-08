'use client';

import React from 'react';
import { PMaxListingGroupItem } from '@/types';
import { ShoppingBag, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';

interface PMaxAuditTableProps {
  pmaxListings: PMaxListingGroupItem[];
}

export function PMaxAuditTable({ pmaxListings }: PMaxAuditTableProps) {
  return (
    <div className="border border-zinc-800/80 rounded-2xl overflow-hidden bg-zinc-950/60 shadow-xl">
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white">Auditoría de Listing Groups en Performance Max (PMax)</h3>
        </div>
        <span className="text-[11px] text-zinc-400 font-mono bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800">
          Feed Google Merchant Center
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/20 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
              <th className="py-2.5 px-3">Categoría de Catálogo</th>
              <th className="py-2.5 px-3 text-center">Productos</th>
              <th className="py-2.5 px-3 text-right">Coste (7d)</th>
              <th className="py-2.5 px-3 text-right">Clics</th>
              <th className="py-2.5 px-3 text-right">Conv.</th>
              <th className="py-2.5 px-3 text-right">ROAS</th>
              <th className="py-2.5 px-3 text-center">Diagnóstico</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
            {pmaxListings.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-zinc-500">
                  No hay grupos de fichas de PMax cargados.
                </td>
              </tr>
            ) : (
              pmaxListings.map((group) => {
                const isWinner = group.roas >= 3.0;
                const isWaster = group.cost > 5 && group.conversions === 0;

                return (
                  <tr key={group.id} className="hover:bg-zinc-900/30 transition-colors">
                    <td className="py-2.5 px-3">
                      <div className="flex flex-col">
                        <span className="font-semibold text-white">{group.category}</span>
                        <span className="text-[10px] text-zinc-500 font-mono">{group.assetGroupName}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-zinc-400">
                      {group.productsCount}
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium text-zinc-200">
                      {group.cost.toFixed(2)} €
                    </td>
                    <td className="py-2.5 px-3 text-right text-zinc-400">
                      {group.clicks}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-white">
                      {group.conversions.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold">
                      <span className={isWinner ? 'text-emerald-400' : isWaster ? 'text-rose-400' : 'text-amber-400'}>
                        {group.roas > 0 ? `${group.roas.toFixed(1)}x` : '0.0x'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {isWinner ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <TrendingUp className="w-3 h-3" /> Motor Rentable
                        </span>
                      ) : isWaster ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <AlertCircle className="w-3 h-3" /> Fuga de Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-800 text-zinc-400">
                          <CheckCircle2 className="w-3 h-3" /> Estable
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

