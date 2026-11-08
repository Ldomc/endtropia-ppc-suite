'use client';

import React, { useState } from 'react';
import { X, Plus, Receipt } from 'lucide-react';

interface NewInvoiceModalProps {
  isOpen: boolean;
  clientId: string;
  onClose: () => void;
  onSaved: () => void;
}

export function NewInvoiceModal({ isOpen, clientId, onClose, onSaved }: NewInvoiceModalProps) {
  const [channelSlug, setChannelSlug] = useState('idealo');
  const [channelName, setChannelName] = useState('Idealo Marketplace');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [costEur, setCostEur] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleChannelSelect = (slug: string, name: string) => {
    setChannelSlug(slug);
    setChannelName(name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!costEur || Number(costEur) <= 0) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          channelSlug,
          channelName,
          month,
          year,
          costEur: Number(costEur),
          invoiceNumber
        })
      });

      if (res.ok) {
        onSaved();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Registrar Factura de Canal / Marketplace</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="text-zinc-400 font-semibold block mb-1.5">Plataforma / Canal:</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { slug: 'idealo', name: 'Idealo' },
                { slug: 'miravia', name: 'Miravia' },
                { slug: 'amazon', name: 'Amazon' },
                { slug: 'tiktok', name: 'TikTok Ads' },
                { slug: 'criteo', name: 'Criteo' },
                { slug: 'otro', name: 'Otro Canal' }
              ].map(c => (
                <button
                  type="button"
                  key={c.slug}
                  onClick={() => handleChannelSelect(c.slug, c.name)}
                  className={`py-2 px-2.5 rounded-lg border font-semibold text-center transition-all ${
                    channelSlug === c.slug
                      ? 'bg-amber-950/60 border-amber-500 text-amber-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-zinc-400 font-semibold block mb-1">Mes:</label>
              <select
                value={month}
                onChange={e => setMonth(Number(e.target.value))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-white font-mono"
              >
                {['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'].map((m, idx) => (
                  <option key={idx} value={idx + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-zinc-400 font-semibold block mb-1">Año:</label>
              <input
                type="number"
                value={year}
                onChange={e => setYear(Number(e.target.value))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-zinc-400 font-semibold block mb-1">Gasto de la Factura (€ sin IVA o Total):</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="Ej: 1450.00"
              value={costEur}
              onChange={e => setCostEur(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-white font-mono text-sm placeholder:text-zinc-600 focus:border-amber-500 outline-none"
            />
          </div>

          <div>
            <label className="text-zinc-400 font-semibold block mb-1">Nº de Factura / Referencia (Opcional):</label>
            <input
              type="text"
              placeholder="Ej: FRA-IDEALO-2026-11"
              value={invoiceNumber}
              onChange={e => setInvoiceNumber(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-white font-mono placeholder:text-zinc-600 focus:border-amber-500 outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold bg-amber-500 text-black hover:bg-amber-400 transition-colors shadow-lg disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>{isSubmitting ? 'Guardando...' : 'Guardar Factura'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

