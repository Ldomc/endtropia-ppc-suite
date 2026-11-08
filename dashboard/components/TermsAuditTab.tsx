'use client';

import React, { useState } from 'react';
import { SearchTermAudit, TermSortOption } from '@/types';
import { ShieldAlert, Check, AlertCircle, Ban, Sparkles, ArrowUpDown, Bot } from 'lucide-react';
import { DirectBlockModal } from './DirectBlockModal';
import { TermsTable } from './TermsTable';

interface TermsAuditTabProps {
  terms: SearchTermAudit[];
  onToggleTerm: (id: number) => void;
  onToggleAll?: () => void;
  onChangeMatchType: (id: number, matchType: 'PHRASE' | 'EXACT') => void;
  onEditTargetKeyword?: (id: number, keyword: string) => void;
  onAddCustomNegative?: (keyword: string, matchType: 'PHRASE' | 'EXACT') => Promise<void>;
  onScaleTerm?: (term: SearchTermAudit) => Promise<void>;
  onScaleBulk?: () => Promise<void>;
  onApplySelection: () => Promise<void>;
  onAiAudit?: () => Promise<void>;
  isApplying: boolean;
  successMessage: string | null;
  errorMessage: string | null;
}

export function TermsAuditTab({
  terms,
  onToggleTerm,
  onToggleAll,
  onChangeMatchType,
  onEditTargetKeyword,
  onAddCustomNegative,
  onScaleTerm,
  onScaleBulk,
  onApplySelection,
  onAiAudit,
  isApplying,
  successMessage,
  errorMessage
}: TermsAuditTabProps) {
  const [filter, setFilter] = useState<'all' | 'opportunities' | 'flagged' | 'protected'>('all');
  const [sortOption, setSortOption] = useState<TermSortOption>('conversions_desc');
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmittingCustom, setIsSubmittingCustom] = useState(false);

  const filteredTerms = terms.filter(t => {
    if (filter === 'opportunities') return t.status === 'OPPORTUNITY' || (t.conversions >= 1 && !t.is_flagged_negative);
    if (filter === 'flagged') return t.is_flagged_negative;
    if (filter === 'protected') return !t.is_flagged_negative && t.status !== 'OPPORTUNITY';
    return true;
  });

  const sortedTerms = [...filteredTerms].sort((a, b) => {
    const convA = Number(a.conversions || 0);
    const convB = Number(b.conversions || 0);
    const costA = Number(a.cost || 0);
    const costB = Number(b.cost || 0);

    if (sortOption === 'conversions_desc') {
      if (convB !== convA) return convB - convA;
      return costA - costB;
    }
    if (sortOption === 'best_cpa') {
      if (convA > 0 && convB > 0) {
        const cpaA = costA / convA;
        const cpaB = costB / convB;
        if (Math.abs(cpaA - cpaB) > 0.001) return cpaA - cpaB;
        return convB - convA;
      }
      if (convA > 0) return -1;
      if (convB > 0) return 1;
      return costA - costB;
    }
    if (sortOption === 'cost_desc') return costB - costA;
    if (sortOption === 'cost_asc') return costA - costB;
    if (sortOption === 'alpha') return a.search_term.localeCompare(b.search_term);
    return 0;
  });

  const opportunitiesCount = terms.filter(t => t.status === 'OPPORTUNITY' || (t.conversions >= 1 && !t.is_flagged_negative)).length;
  const flaggedCount = terms.filter(t => t.is_flagged_negative).length;
  const protectedCount = terms.filter(t => !t.is_flagged_negative && t.status !== 'OPPORTUNITY').length;

  const selectedWinners = filteredTerms.filter(t => t.selected && (t.status === 'OPPORTUNITY' || (!t.is_flagged_negative && t.conversions >= 1)));
  const selectedWasters = filteredTerms.filter(t => t.selected && t.is_flagged_negative);
  const allFilteredSelected = filteredTerms.length > 0 && filteredTerms.every(t => t.selected);

  const handleCustomSubmit = async (keyword: string, matchType: 'PHRASE' | 'EXACT') => {
    if (!onAddCustomNegative) return;
    setIsSubmittingCustom(true);
    try {
      await onAddCustomNegative(keyword, matchType);
    } finally {
      setIsSubmittingCustom(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert Banners */}
      {successMessage && (
        <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl flex items-center gap-3 text-sm animate-in fade-in duration-200">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-rose-950/40 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl flex items-center gap-3 text-sm animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Header & Controls Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Cazador de Términos & Oportunidades</h2>
            <p className="text-xs text-zinc-400">Auditoría con WooCommerce: Escalar ventas ganadoras y erradicar fugas</p>
          </div>
        </div>

        {/* Action, Filter & Sort Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {onAiAudit && (
            <button
              onClick={onAiAudit}
              disabled={isApplying}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-900/60 to-purple-900/60 hover:from-indigo-800 hover:to-purple-800 text-xs font-bold text-indigo-200 border border-indigo-700/50 shadow-md shadow-indigo-950/40 transition-all disabled:opacity-50"
              title="El Agente IA analiza semánticamente las fugas, protege los términos Core y extrae las raíces tóxicas"
            >
              <Bot className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>🤖 Auto-Auditar con Agente IA</span>
            </button>
          )}

          {onAddCustomNegative && (
            <button
              onClick={() => setShowAddModal(!showAddModal)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-rose-300 border border-rose-900/40 transition-colors"
            >
              <Ban className="w-3.5 h-3.5 text-rose-400" />
              <span>+ Bloquear Palabra Directa</span>
            </button>
          )}

          {/* Quick Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded-xl text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-zinc-500 text-[11px] font-medium hidden sm:inline">Ordenar:</span>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as TermSortOption)}
              className="bg-transparent text-zinc-200 text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="conversions_desc" className="bg-zinc-900 text-zinc-200">🏆 Más Conversiones</option>
              <option value="best_cpa" className="bg-zinc-900 text-emerald-400">⚡ Menos Gasto / Más Conv (Mejor CPA)</option>
              <option value="cost_desc" className="bg-zinc-900 text-rose-400">💸 Mayor Gasto (Fugas)</option>
              <option value="cost_asc" className="bg-zinc-900 text-zinc-200">🪙 Menor Gasto</option>
              <option value="alpha" className="bg-zinc-900 text-zinc-200">🔤 Alfabético (A-Z)</option>
            </select>
          </div>

          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 p-1 rounded-xl text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                filter === 'all' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Todos ({terms.length})
            </button>
            <button
              onClick={() => setFilter('opportunities')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors flex items-center gap-1 ${
                filter === 'opportunities' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'text-emerald-400/80 hover:text-emerald-300'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Ganadoras ({opportunitiesCount})</span>
            </button>
            <button
              onClick={() => setFilter('flagged')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                filter === 'flagged' ? 'bg-zinc-800 text-rose-400 shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Fugas ({flaggedCount})
            </button>
            <button
              onClick={() => setFilter('protected')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                filter === 'protected' ? 'bg-zinc-800 text-emerald-400 shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Protegidos ({protectedCount})
            </button>
          </div>
        </div>
      </div>

      {/* Direct Block Modal Component */}
      <DirectBlockModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleCustomSubmit}
        isSubmitting={isSubmittingCustom}
      />

      {/* Main Table View */}
      <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
        <TermsTable
          terms={sortedTerms}
          onToggleTerm={onToggleTerm}
          onToggleAll={onToggleAll}
          allSelected={allFilteredSelected}
          onChangeMatchType={onChangeMatchType}
          onEditTargetKeyword={onEditTargetKeyword}
          onScaleTerm={onScaleTerm}
          isScaling={isApplying}
          sortOption={sortOption}
          onSortChange={setSortOption}
        />

        {/* Footer Action Bar with Bulk Actions for BOTH Winners & Wasters */}
        <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="text-zinc-400 font-mono text-[11px]">
            Seleccionados: <span className="text-emerald-400 font-semibold">{selectedWinners.length} ganadoras</span> • <span className="text-rose-400 font-semibold">{selectedWasters.length} fugas</span>
          </div>

          <div className="flex items-center gap-2">
            {selectedWinners.length > 0 && onScaleBulk && (
              <button
                onClick={onScaleBulk}
                disabled={isApplying}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50 transition-all text-xs disabled:opacity-40"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {isApplying ? 'Añadiendo...' : `Añadir ${selectedWinners.length} Ganadoras a Ads [EXACT]`}
                </span>
              </button>
            )}

            {selectedWasters.length > 0 && (
              <button
                onClick={onApplySelection}
                disabled={isApplying}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-950/50 transition-all disabled:opacity-40 text-xs"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>
                  {isApplying ? 'Aplicando...' : `Bloquear ${selectedWasters.length} Fugas en Ads [PHRASE]`}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
