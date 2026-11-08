'use client';

import React, { useState } from 'react';
import { CampaignMetric } from '@/types';
import { DollarSign, X, Check, Loader2, Sparkles, AlertCircle } from 'lucide-react';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: CampaignMetric | null;
  clientId: string;
  onConfirmBudget: (campaignId: string, campaignName: string, newBudget: number) => Promise<void>;
}

export function BudgetModal({ isOpen, onClose, campaign, onConfirmBudget }: BudgetModalProps) {
  const [budgetEur, setBudgetEur] = useState<number>(15);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !campaign) return null;

  const quickAmounts = [10, 15, 20, 25, 30, 50];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (budgetEur < 1 || budgetEur > 5000) {
      setError('El presupuesto debe estar entre 1 € y 5.000 € al día.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await onConfirmBudget(campaign.campaign_id, campaign.campaign_name, budgetEur);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al modificar presupuesto');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden p-6 text-zinc-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Ajustar Presupuesto Diario</h3>
            <p className="text-xs text-zinc-400">{campaign.campaign_name} (ID: {campaign.campaign_id})</p>
          </div>
        </div>

        {/* AI Insight Pill */}
        <div className="mb-5 p-3 rounded-xl bg-indigo-950/40 border border-indigo-800/40 text-xs text-indigo-300 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <span>
            <strong>Recomendación Gemini 2.5:</strong> Si la cuota de impresiones perdida por presupuesto supera el 25%, aumentar a 15 €/día garantiza captura de demanda en picos de búsqueda.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Nuevo Presupuesto Diario (€ / día)
            </label>
            <div className="relative">
              <input
                type="number"
                step="1"
                min="1"
                max="5000"
                value={budgetEur}
                onChange={(e) => setBudgetEur(Number(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-lg font-bold text-white focus:outline-none focus:border-indigo-500"
                required
              />
              <span className="absolute right-4 top-3 text-sm font-semibold text-zinc-500">€ / día</span>
            </div>
          </div>

          {/* Quick Select Pills */}
          <div>
            <p className="text-[11px] font-medium text-zinc-400 mb-2">Presupuestos Rápidos:</p>
            <div className="flex flex-wrap gap-2">
              {quickAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setBudgetEur(amt)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    budgetEur === amt
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'bg-zinc-800/70 text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  {amt} €
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-600/20 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enviando a Google Ads...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Aplicar en Google Ads</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

