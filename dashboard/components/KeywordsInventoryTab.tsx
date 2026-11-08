'use client';

import React, { useState } from 'react';
import { BiddingKeyword, NegativeKeywordItem } from '@/types';
import { KeyRound, AlertTriangle, Ban, PauseCircle, PlayCircle, Info } from 'lucide-react';

interface KeywordsInventoryTabProps {
  biddingKeywords: BiddingKeyword[];
  negativeKeywords: NegativeKeywordItem[];
  cpaTarget: number;
  onToggleKeywordStatus?: (keyword: BiddingKeyword) => Promise<void>;
  isPausing?: boolean;
}

export function KeywordsInventoryTab({
  biddingKeywords,
  negativeKeywords,
  cpaTarget,
  onToggleKeywordStatus,
  isPausing
}: KeywordsInventoryTabProps) {
  const [subTab, setSubTab] = useState<'bidding' | 'negatives'>('bidding');

  return (
    <div className="space-y-6">
      {/* Header & Sub-tab Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Inventario de Palabras Clave</h2>
            <p className="text-xs text-zinc-400">Control integral de palabras activas en subasta y exclusiones negativas</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 p-1 rounded-xl text-xs">
          <button
            onClick={() => setSubTab('bidding')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              subTab === 'bidding' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Activas en Pujas ({biddingKeywords.length})
          </button>
          <button
            onClick={() => setSubTab('negatives')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              subTab === 'negatives' ? 'bg-zinc-800 text-rose-300 shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Negativas en Campaña ({negativeKeywords.length})
          </button>
        </div>
      </div>

      {/* Director Advice Banner */}
      {subTab === 'bidding' && (
        <div className="bg-indigo-950/30 border border-indigo-500/20 p-4 rounded-2xl flex items-start gap-3 text-xs">
          <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-indigo-200">
              Criterio de Presupuesto del Director (10 €/día = ~9 clics diarios):
            </p>
            <p className="text-zinc-300 leading-relaxed">
              Tener demasiadas palabras activas dispersa el presupuesto e impide que Google Ads aprenda.
              Se recomienda mantener únicamente de <strong>3 a 5 palabras CORE de alta intención</strong> (como <em>&quot;financiar movil&quot;</em>) y <strong>pausar</strong> aquellas con CPA superior a {cpaTarget} € o Quality Score bajo (como <em>&quot;iphone 14 pro max&quot;</em> a 22,62 €).
            </p>
          </div>
        </div>
      )}

      {/* Sub-tab 1: Bidding Keywords */}
      {subTab === 'bidding' && (
        <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 font-semibold uppercase tracking-wider text-[10px] bg-zinc-950/40">
                  <th className="py-3 px-4">Palabra Clave</th>
                  <th className="py-3 px-4">Grupo / Concordancia</th>
                  <th className="py-3 px-4">Estado & Calidad</th>
                  <th className="py-3 px-4">Clics / Imp.</th>
                  <th className="py-3 px-4">Coste</th>
                  <th className="py-3 px-4">Conversiones</th>
                  <th className="py-3 px-4">CPA</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {biddingKeywords.map((kw) => {
                  const isHighCpa = kw.cpa !== null && kw.cpa > cpaTarget;
                  const hasWarning = !!kw.warning;
                  const isPaused = kw.status.toLowerCase().includes('paus');

                  return (
                    <tr key={kw.id} className="hover:bg-zinc-900/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-white">
                        <span>&quot;{kw.keyword}&quot;</span>
                        {hasWarning && (
                          <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-400 font-sans">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>{kw.warning}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-400">
                        <div className="text-white text-[11px]">{kw.adGroup}</div>
                        <div className="text-[10px] text-zinc-500">{kw.matchType}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isPaused
                              ? 'bg-zinc-800 text-zinc-400 border border-zinc-700/60'
                              : kw.status === 'Apto'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {kw.status}
                          </span>
                          {kw.qualityScore && (
                            <div className="flex flex-col">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                kw.qualityScore >= 7 ? 'text-emerald-400' : kw.qualityScore >= 5 ? 'text-amber-400' : 'text-rose-400'
                              }`}>
                                QS {kw.qualityScore}/10
                              </span>
                              {kw.creativeQs && (
                                <div className="flex items-center gap-1.5 text-[9px] font-mono mt-0.5">
                                  <span title={`Relevancia Anuncio: ${kw.creativeQs}`} className={kw.creativeQs.includes('ENCIMA') ? 'text-emerald-400' : kw.creativeQs.includes('DEBAJO') ? 'text-rose-400' : 'text-zinc-500'}>
                                    Ad:{kw.creativeQs.includes('ENCIMA') ? '▲' : kw.creativeQs.includes('DEBAJO') ? '▼' : '●'}
                                  </span>
                                  <span title={`Experiencia Landing Page: ${kw.postClickQs}`} className={kw.postClickQs?.includes('ENCIMA') ? 'text-emerald-400' : kw.postClickQs?.includes('DEBAJO') ? 'text-rose-400' : 'text-zinc-500'}>
                                    LP:{kw.postClickQs?.includes('ENCIMA') ? '▲' : kw.postClickQs?.includes('DEBAJO') ? '▼' : '●'}
                                  </span>
                                  <span title={`CTR Esperado: ${kw.searchPredictedCtr}`} className={kw.searchPredictedCtr?.includes('ENCIMA') ? 'text-emerald-400' : kw.searchPredictedCtr?.includes('DEBAJO') ? 'text-rose-400' : 'text-zinc-500'}>
                                    CTR:{kw.searchPredictedCtr?.includes('ENCIMA') ? '▲' : kw.searchPredictedCtr?.includes('DEBAJO') ? '▼' : '●'}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-300">
                        <div>{kw.clicks} clics</div>
                        <div className="text-[10px] text-zinc-500">{(kw.ctr * 100).toFixed(1)}% CTR • {kw.impressions} imp.</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white">
                        {kw.cost.toFixed(2)} €
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-400">
                        {kw.conversions.toFixed(1)}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold">
                        {kw.cpa !== null ? (
                          <span className={isHighCpa ? 'text-rose-400' : 'text-emerald-400'}>
                            {kw.cpa.toFixed(2)} €
                          </span>
                        ) : (
                          <span className="text-zinc-600">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {onToggleKeywordStatus && (
                          <button
                            onClick={() => onToggleKeywordStatus(kw)}
                            disabled={isPausing}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                              isPaused
                                ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30'
                                : 'bg-zinc-800 hover:bg-rose-950/40 text-rose-300 border border-zinc-700/80 hover:border-rose-800/60'
                            }`}
                          >
                            {isPaused ? <PlayCircle className="w-3.5 h-3.5" /> : <PauseCircle className="w-3.5 h-3.5" />}
                            <span>{isPaused ? 'Reanudar' : 'Pausar'}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-tab 2: Negative Keywords Library */}
      {subTab === 'negatives' && (
        <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 font-semibold uppercase tracking-wider text-[10px] bg-zinc-950/40">
                  <th className="py-3 px-4">Palabra Clave Negativa</th>
                  <th className="py-3 px-4">Tipo de Concordancia</th>
                  <th className="py-3 px-4">Nivel de Aplicación</th>
                  <th className="py-3 px-4 text-right">Campaña / Grupo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {negativeKeywords.map((neg) => (
                  <tr key={neg.id} className="hover:bg-zinc-900/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-medium text-rose-300 flex items-center gap-2">
                      <Ban className="w-3.5 h-3.5 text-rose-400" />
                      <span>{neg.keyword}</span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300">
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-zinc-800 border border-zinc-700/60 font-mono">
                        {neg.matchType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400">
                      {neg.level}
                    </td>
                    <td className="py-3.5 px-4 text-right text-zinc-300 font-medium">
                      {neg.campaignName}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
