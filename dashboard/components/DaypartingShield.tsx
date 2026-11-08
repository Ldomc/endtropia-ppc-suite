'use client';

import React from 'react';
import { HourlyDaypartingItem } from '@/types';
import { Moon, Clock, ShieldCheck, AlertTriangle, Loader2 } from 'lucide-react';

interface DaypartingShieldProps {
  hourlyDayparting: HourlyDaypartingItem[];
  onApplyNightShield: () => Promise<void>;
  isShielding: boolean;
}

export function DaypartingShield({ hourlyDayparting, onApplyNightShield, isShielding }: DaypartingShieldProps) {
  const nightFugue = hourlyDayparting.find(h => h.isNightFugue);
  const isNightActive = nightFugue && nightFugue.currentBidModifier < 0;

  return (
    <div className="border border-zinc-800/80 rounded-2xl overflow-hidden bg-zinc-950/60 shadow-xl">
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Moon className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold text-white">Rendimiento por Franjas Horarias & Escudo Nocturno</h3>
        </div>

        <button
          onClick={onApplyNightShield}
          disabled={isShielding || isNightActive}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
            isNightActive
              ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-500/30 cursor-default'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50'
          }`}
        >
          {isShielding ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Aplicando Escudo...</span>
            </>
          ) : isNightActive ? (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Escudo Nocturno Activo (-50%)</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-200" />
              <span>Activar Escudo Nocturno (-50%)</span>
            </>
          )}
        </button>
      </div>

      <div className="p-4">
        {nightFugue && !isNightActive && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>Fuga Nocturna Detectada:</strong> Se han gastado {nightFugue.cost.toFixed(2)} € ({nightFugue.clicks} clics) entre la 01:00 y las 07:00 con 0 compras en WooCommerce.
              </span>
            </div>
            <span className="text-[11px] font-bold text-amber-400 underline cursor-pointer" onClick={onApplyNightShield}>
              Recortar ahora
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {hourlyDayparting.map((slot) => {
            const isNight = slot.isNightFugue;
            return (
              <div
                key={slot.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  isNight && !isNightActive
                    ? 'bg-amber-950/20 border-amber-500/30'
                    : 'bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    {isNight ? <Moon className="w-3.5 h-3.5 text-amber-400" /> : <Clock className="w-3.5 h-3.5 text-zinc-400" />}
                    <span className="text-xs font-bold text-white">{slot.timeSlot}</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500">{slot.hours}</span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>Gasto:</span>
                    <span className="font-semibold text-zinc-200">{slot.cost.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Clics:</span>
                    <span className="font-semibold text-zinc-200">{slot.clicks}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Conversiones:</span>
                    <span className="font-bold text-white">{slot.conversions.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400 pt-1 border-t border-zinc-800/60">
                    <span>Ajuste Puja:</span>
                    <span className={`font-mono font-bold text-[11px] ${slot.currentBidModifier < 0 ? 'text-rose-400' : 'text-zinc-300'}`}>
                      {slot.currentBidModifier === 0 ? '0% (Base)' : `${(slot.currentBidModifier * 100).toFixed(0)}%`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

