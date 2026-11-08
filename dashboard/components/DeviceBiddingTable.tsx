'use client';

import React from 'react';
import { DeviceDaypartingItem } from '@/types';
import { Smartphone, Laptop, Tablet, Loader2 } from 'lucide-react';

interface DeviceBiddingTableProps {
  deviceDayparting: DeviceDaypartingItem[];
  onUpdateModifier: (deviceType: 'MOBILE' | 'DESKTOP' | 'TABLET', newModifier: number) => Promise<void>;
  updatingDevice: string | null;
}

const MODIFIER_OPTIONS = [
  { label: '-100% (Excluir)', value: -1.0 },
  { label: '-50%', value: -0.5 },
  { label: '-20%', value: -0.2 },
  { label: '0% (Base)', value: 0.0 },
  { label: '+20%', value: 0.2 },
  { label: '+50%', value: 0.5 },
];

export function DeviceBiddingTable({ deviceDayparting, onUpdateModifier, updatingDevice }: DeviceBiddingTableProps) {
  return (
    <div className="border border-zinc-800/80 rounded-2xl overflow-hidden bg-zinc-950/60 shadow-xl">
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold text-white">Rendimiento por Dispositivo & Modificadores</h3>
        </div>
        <span className="text-[11px] text-zinc-500 font-mono">Control Bidireccional</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/20 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
              <th className="py-2.5 px-3">Dispositivo</th>
              <th className="py-2.5 px-3 text-right">Coste</th>
              <th className="py-2.5 px-3 text-right">Clics</th>
              <th className="py-2.5 px-3 text-right">Conv.</th>
              <th className="py-2.5 px-3 text-right">Ajuste de Puja</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
            {deviceDayparting.map((dev) => {
              const Icon = dev.deviceType === 'MOBILE' ? Smartphone : dev.deviceType === 'DESKTOP' ? Laptop : Tablet;
              const isUpdating = updatingDevice === dev.deviceType;

              return (
                <tr key={dev.id} className="hover:bg-zinc-900/30 transition-colors">
                  <td className="py-2.5 px-3 flex items-center gap-1.5 font-medium text-white">
                    <Icon className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{dev.deviceType === 'MOBILE' ? 'Móviles' : dev.deviceType === 'DESKTOP' ? 'Ordenadores' : 'Tablets'}</span>
                  </td>
                  <td className="py-2.5 px-3 text-right text-zinc-200">{dev.cost.toFixed(2)} €</td>
                  <td className="py-2.5 px-3 text-right text-zinc-400">{dev.clicks}</td>
                  <td className="py-2.5 px-3 text-right text-emerald-400 font-bold">{dev.conversions.toFixed(1)}</td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {isUpdating && <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />}
                      <select
                        disabled={isUpdating}
                        value={dev.bidModifier}
                        onChange={(e) => onUpdateModifier(dev.deviceType, Number(e.target.value))}
                        className={`text-[11px] font-mono font-bold rounded px-2 py-1 border transition focus:outline-none cursor-pointer ${
                          dev.bidModifier < 0
                            ? 'bg-rose-950/40 text-rose-300 border-rose-500/30 hover:border-rose-400'
                            : dev.bidModifier > 0
                            ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30 hover:border-emerald-400'
                            : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-zinc-500'
                        } disabled:opacity-50`}
                      >
                        {MODIFIER_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-zinc-900 text-white">
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

