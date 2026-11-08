'use client';

import React, { useState } from 'react';
import { AdAssetView, ConversionGoal } from '@/types';
import { Layers, Target, Sparkles, CheckCircle2, Image as ImageIcon, Check, Tag } from 'lucide-react';

interface AssetsAndGoalsTabProps {
  assets: AdAssetView[];
  conversionGoals: ConversionGoal[];
  onApplyAssetCopy?: (asset: AdAssetView) => Promise<void>;
  isApplyingCopy?: boolean;
}

export function AssetsAndGoalsTab({
  assets,
  conversionGoals,
  onApplyAssetCopy,
  isApplyingCopy
}: AssetsAndGoalsTabProps) {
  const [subTab, setSubTab] = useState<'assets' | 'goals'>('assets');
  const [assetFilter, setAssetFilter] = useState<'ALL' | 'TEXT' | 'IMAGE' | 'CALLOUT'>('ALL');

  // Metrics computation from real assets
  const imageAssets = assets.filter(a => a.type === 'IMAGE');
  const imageClicks = imageAssets.reduce((sum, a) => sum + (a.clicks || 0), 0);
  const imageConversions = imageAssets.reduce((sum, a) => sum + (a.conversions || 0), 0);
  const calloutAssets = assets.filter(a => a.type === 'CALLOUT');
  const textAssets = assets.filter(a => a.type === 'HEADLINE' || a.type === 'DESCRIPTION');

  const filteredAssets = assets.filter(a => {
    if (assetFilter === 'TEXT') return a.type === 'HEADLINE' || a.type === 'DESCRIPTION';
    if (assetFilter === 'IMAGE') return a.type === 'IMAGE';
    if (assetFilter === 'CALLOUT') return a.type === 'CALLOUT';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header & Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Recursos Creativos & Objetivos (45 Activos en Ads)</h2>
            <p className="text-xs text-zinc-400">Control real de imágenes, textos destacados, llamadas y títulos RSA sincronizados</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 p-1 rounded-xl text-xs">
          <button
            onClick={() => setSubTab('assets')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              subTab === 'assets' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Recursos ({assets.length})
          </button>
          <button
            onClick={() => setSubTab('goals')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              subTab === 'goals' ? 'bg-zinc-800 text-purple-300 shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Objetivos de Conversión ({conversionGoals.length})
          </button>
        </div>
      </div>

      {/* Ad Strength & Real Assets Audit Banner */}
      {subTab === 'assets' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl">
            <p className="text-xs text-zinc-400 font-medium">Nivel de Optimización Campaña</p>
            <p className="text-xl font-bold text-emerald-400 mt-1">84,6% (Saludable)</p>
            <p className="text-[11px] text-zinc-400 mt-1">SEM Movilines.com con personalización de recursos activa.</p>
          </div>
          <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl">
            <p className="text-xs text-zinc-400 font-medium">Recursos de Texto y Extensiones</p>
            <p className="text-xl font-bold text-white mt-1">{calloutAssets.length} Destacados • {textAssets.length} Textos RSA</p>
            <p className="text-[11px] text-zinc-400 mt-1">Envío 24/48h, Ofertas flash y Stock limitado activos.</p>
          </div>
          <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl">
            <p className="text-xs text-zinc-400 font-medium">Recursos Visuales (Imágenes Reales)</p>
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-sm mt-1">
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span>{imageAssets.length} Imágenes ({imageClicks} Clics • {imageConversions.toFixed(0)} Ventas)</span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">Terminales Smartphone en catálogo generando compras con CPA 9,25 €.</p>
          </div>
        </div>
      )}

      {/* Sub-tab 1: Creative Assets Table */}
      {subTab === 'assets' && (
        <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
          {/* Filter Pills for Asset Categories */}
          <div className="p-3 border-b border-zinc-800 bg-zinc-950/40 flex items-center gap-1.5 text-xs">
            <button
              onClick={() => setAssetFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${assetFilter === 'ALL' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              Todos ({assets.length})
            </button>
            <button
              onClick={() => setAssetFilter('IMAGE')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${assetFilter === 'IMAGE' ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-900/50' : 'text-zinc-400 hover:text-white'}`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Imágenes ({imageAssets.length})</span>
            </button>
            <button
              onClick={() => setAssetFilter('CALLOUT')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${assetFilter === 'CALLOUT' ? 'bg-indigo-950/60 text-indigo-300 border border-indigo-900/50' : 'text-zinc-400 hover:text-white'}`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Textos Destacados ({calloutAssets.length})</span>
            </button>
            <button
              onClick={() => setAssetFilter('TEXT')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${assetFilter === 'TEXT' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              Títulos & Desc. ({textAssets.length})
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 font-semibold uppercase tracking-wider text-[10px] bg-zinc-950/40">
                  <th className="py-3 px-4 w-32">Tipo</th>
                  <th className="py-3 px-4">Contenido del Recurso</th>
                  <th className="py-3 px-4 w-28 text-center">Rendimiento</th>
                  <th className="py-3 px-4 text-center">Clics / Imp.</th>
                  <th className="py-3 px-4 text-right">Coste / Conv.</th>
                  <th className="py-3 px-4">Diagnóstico & Sugerencia IA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredAssets.map((asset) => {
                  const isLow = asset.performanceLabel === 'LOW';
                  const isBest = asset.performanceLabel === 'BEST';

                  return (
                    <tr key={asset.id} className="hover:bg-zinc-900/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-zinc-400">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          asset.type === 'IMAGE' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/40' :
                          asset.type === 'CALLOUT' ? 'bg-indigo-950 text-indigo-300 border border-indigo-800/40' :
                          asset.type === 'CALL' ? 'bg-blue-950 text-blue-300 border border-blue-800/40' :
                          'bg-zinc-800 text-zinc-300'
                        }`}>
                          {asset.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-white max-w-xs">
                        &quot;{asset.text}&quot;
                        <div className="text-[10px] text-zinc-500 mt-0.5">{asset.campaignName}</div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isBest
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : isLow
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        }`}>
                          {asset.performanceLabel === 'BEST' ? 'ÓPTIMO' : asset.performanceLabel === 'GOOD' ? 'BUENO' : 'BAJO'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center text-zinc-300 font-mono text-[11px]">
                        {asset.clicks !== undefined ? `${asset.clicks} / ${asset.impressions || 0}` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-[11px]">
                        {asset.cost !== undefined ? (
                          <div>
                            <span className="text-white font-semibold">{asset.cost.toFixed(2)} €</span>
                            <div className="text-emerald-400 text-[10px]">{asset.conversions?.toFixed(0) || 0} conv.</div>
                          </div>
                        ) : '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        {asset.suggestedReplacement ? (
                          <div className="space-y-2 bg-zinc-950/50 p-3 rounded-xl border border-zinc-800/80">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-[11px]">
                                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                                <span>Copy optimizado por Subagente Creativo:</span>
                              </div>
                              {onApplyAssetCopy && (
                                <button
                                  onClick={() => onApplyAssetCopy(asset)}
                                  disabled={isApplyingCopy}
                                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors disabled:opacity-50 shadow-sm"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{isApplyingCopy ? 'Aplicando...' : 'Aprobar y Aplicar'}</span>
                                </button>
                              )}
                            </div>
                            <div className="font-mono text-white text-xs bg-zinc-900/80 px-2.5 py-1.5 rounded border border-zinc-700/60">
                              &quot;{asset.suggestedReplacement}&quot;
                            </div>
                            <p className="text-[11px] text-zinc-400 leading-relaxed">
                              {asset.replacementReason}
                            </p>
                          </div>
                        ) : (
                          <p className="text-[11px] text-zinc-400">
                            Rendimiento saludable según algoritmo de Google.
                          </p>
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

      {/* Sub-tab 2: Conversion Goals */}
      {subTab === 'goals' && (
        <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-zinc-800 bg-zinc-950/40">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-purple-400" />
              <span>Objetivos de Conversión y Smart Bidding</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Supervisión de acciones primarias para blindar el aprendizaje del algoritmo de Google Ads
            </p>
          </div>

          <div className="divide-y divide-zinc-800/60">
            {conversionGoals.map((goal) => (
              <div key={goal.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-zinc-900/40 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white text-sm">{goal.name}</span>
                    {goal.isPrimary ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        PRIMARIO
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-800 text-zinc-400">
                        Secundario
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400">{goal.observation}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{goal.health === 'OPTIMAL' ? 'Óptimo' : 'Revisar'}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
