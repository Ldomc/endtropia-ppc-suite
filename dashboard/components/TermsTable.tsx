'use client';

import React from 'react';
import { SearchTermAudit, TermSortOption } from '@/types';
import { ShieldCheck, ShieldAlert, Sparkles, Check, ArrowUpRight, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface TermsTableProps {
  terms: SearchTermAudit[];
  onToggleTerm: (id: number) => void;
  onToggleAll?: () => void;
  allSelected?: boolean;
  onChangeMatchType: (id: number, matchType: 'PHRASE' | 'EXACT') => void;
  onEditTargetKeyword?: (id: number, keyword: string) => void;
  onScaleTerm?: (term: SearchTermAudit) => Promise<void>;
  isScaling?: boolean;
  sortOption?: TermSortOption;
  onSortChange?: (option: TermSortOption) => void;
}

export function TermsTable({
  terms,
  onToggleTerm,
  onToggleAll,
  allSelected,
  onChangeMatchType,
  onEditTargetKeyword,
  onScaleTerm,
  isScaling,
  sortOption,
  onSortChange
}: TermsTableProps) {
  if (terms.length === 0) {
    return (
      <div className="p-12 text-center text-zinc-500 text-sm">
        No hay términos registrados para este filtro.
      </div>
    );
  }

  const handleNextPerfSort = () => {
    if (!onSortChange) return;
    if (sortOption === 'conversions_desc') onSortChange('best_cpa');
    else if (sortOption === 'best_cpa') onSortChange('cost_desc');
    else if (sortOption === 'cost_desc') onSortChange('cost_asc');
    else onSortChange('conversions_desc');
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-zinc-800 text-zinc-400 font-semibold uppercase tracking-wider text-[10px] bg-zinc-950/40">
            <th className="py-3 px-4 w-14 text-center">
              {onToggleAll ? (
                <input
                  type="checkbox"
                  checked={!!allSelected}
                  onChange={onToggleAll}
                  title="Seleccionar todos los visibles"
                  className="rounded border-zinc-700 bg-zinc-800 text-indigo-500 focus:ring-indigo-500/20 w-4 h-4 cursor-pointer"
                />
              ) : (
                'Acción'
              )}
            </th>
            <th
              className="py-3 px-4 cursor-pointer select-none hover:text-white transition-colors"
              onClick={() => onSortChange && onSortChange(sortOption === 'alpha' ? 'conversions_desc' : 'alpha')}
              title="Clic para ordenar alfabéticamente"
            >
              <div className="flex items-center gap-1.5">
                <span>Término de Búsqueda</span>
                {sortOption === 'alpha' ? (
                  <ArrowUp className="w-3 h-3 text-indigo-400" />
                ) : (
                  <ArrowUpDown className="w-3 h-3 text-zinc-600 hover:text-zinc-400" />
                )}
              </div>
            </th>
            <th
              className="py-3 px-4 cursor-pointer select-none hover:text-white transition-colors"
              onClick={handleNextPerfSort}
              title="Clic para alternar orden: Más Conv ➔ Mejor CPA ➔ Más Gasto ➔ Menor Gasto"
            >
              <div className="flex items-center gap-1.5">
                <span>Gasto / Rendimiento</span>
                {sortOption === 'conversions_desc' && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                    <ArrowDown className="w-2.5 h-2.5" /> Más Conv
                  </span>
                )}
                {sortOption === 'best_cpa' && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">
                    <ArrowUp className="w-2.5 h-2.5" /> Mejor CPA
                  </span>
                )}
                {sortOption === 'cost_desc' && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">
                    <ArrowDown className="w-2.5 h-2.5" /> Más Gasto
                  </span>
                )}
                {sortOption === 'cost_asc' && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-zinc-700 text-zinc-300 text-[9px] font-bold">
                    <ArrowUp className="w-2.5 h-2.5" /> Menos Gasto
                  </span>
                )}
                {!['conversions_desc', 'best_cpa', 'cost_desc', 'cost_asc'].includes(sortOption || '') && (
                  <ArrowUpDown className="w-3 h-3 text-zinc-600 hover:text-zinc-400" />
                )}
              </div>
            </th>
            <th className="py-3 px-4">Diagnóstico del Agente IA & Catálogo</th>
            <th className="py-3 px-4">Concordancia</th>
            <th className="py-3 px-4 text-right">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {terms.map((t) => {
            const isWinner = t.status === 'OPPORTUNITY' || (t.conversions >= 1 && !t.is_flagged_negative);
            const isApplied = t.status === 'APPLIED';
            const isProtected = t.status === 'PROTECTED';

            return (
              <tr
                key={t.id}
                className={`transition-colors ${
                  t.selected
                    ? isWinner
                      ? 'bg-emerald-950/30 hover:bg-emerald-950/40'
                      : 'bg-rose-950/30 hover:bg-rose-950/40'
                    : isWinner
                    ? 'bg-emerald-950/10 hover:bg-emerald-950/20'
                    : 'hover:bg-zinc-900/50'
                }`}
              >
                {/* Action column (Bulk Checkbox + Quick Single Scale) */}
                <td className="py-3.5 px-4 text-center">
                  {isProtected ? (
                    <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto" title="Término Core Protegido por el Agente IA">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    </span>
                  ) : !isApplied ? (
                    <div className="flex items-center justify-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={!!t.selected}
                        onChange={() => onToggleTerm(t.id)}
                        className={`rounded border-zinc-700 bg-zinc-800 w-4 h-4 cursor-pointer ${
                          isWinner
                            ? 'text-emerald-500 focus:ring-emerald-500/20'
                            : 'text-rose-500 focus:ring-rose-500/20'
                        }`}
                      />
                      {isWinner && onScaleTerm && (
                        <button
                          onClick={() => onScaleTerm(t)}
                          disabled={isScaling}
                          title="Añadir a Google Ads en Exacta"
                          className="p-1 rounded bg-emerald-500/10 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/20 transition-colors"
                        >
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </td>

                {/* Term & Campaign */}
                <td className="py-3.5 px-4">
                  <div className="font-medium text-white font-mono flex items-center gap-1.5">
                    <span>&quot;{t.search_term}&quot;</span>
                    {isWinner && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        GANADORA
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    {t.campaign_name} {t.ad_group_name ? `• ${t.ad_group_name}` : ''}
                  </div>
                </td>

                {/* Metrics */}
                <td className="py-3.5 px-4">
                  <div className="font-semibold text-white">
                    {Number(t.cost || 0).toFixed(2)} €
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {t.clicks} clics • {Number(t.conversions || 0).toFixed(1)} conv.
                    {t.conversions > 0 && (
                      <span className="text-emerald-400 font-medium ml-1">
                        (CPA: {(Number(t.cost) / Number(t.conversions)).toFixed(2)} €)
                      </span>
                    )}
                  </div>
                </td>

                {/* AI & Catalog Diagnostic */}
                <td className="py-3.5 px-4 max-w-md">
                  <div className="flex items-start gap-2">
                    {t.is_flagged_negative ? (
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    ) : isWinner ? (
                      <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p className="text-[11px] text-zinc-300 leading-relaxed">
                        {t.ai_reason || 'Sin diagnóstico registrado.'}
                      </p>
                      {t.target_keyword && t.is_flagged_negative && onEditTargetKeyword && (
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <span className="text-zinc-500">Palabra raíz:</span>
                          <input
                            type="text"
                            value={t.target_keyword}
                            onChange={(e) => onEditTargetKeyword(t.id, e.target.value)}
                            className="bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 text-rose-300 font-mono text-[11px] focus:outline-none focus:border-rose-500"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </td>

                {/* Match Type */}
                <td className="py-3.5 px-4">
                  <select
                    value={t.match_type || (isWinner ? 'EXACT' : 'PHRASE')}
                    onChange={(e) => onChangeMatchType(t.id, e.target.value as 'PHRASE' | 'EXACT')}
                    disabled={isApplied}
                    className="bg-zinc-900 border border-zinc-700/80 rounded-lg px-2 py-1 text-[11px] text-zinc-200 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                  >
                    <option value="EXACT">Exacta [EXACT]</option>
                    <option value="PHRASE">Frase [PHRASE]</option>
                  </select>
                </td>

                {/* Status Badge */}
                <td className="py-3.5 px-4 text-right">
                  {isApplied ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <Check className="w-3 h-3" /> Aplicado en Ads
                    </span>
                  ) : isWinner ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <Sparkles className="w-3 h-3" /> Oportunidad
                    </span>
                  ) : t.is_flagged_negative ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                      Fuga Pendiente
                    </span>
                  ) : isProtected ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck className="w-3 h-3" /> Core Protegido
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 text-zinc-400">
                      {t.status}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
