'use client';

import React, { useState } from 'react';
import { X, Store } from 'lucide-react';
import { Client } from '@/types';
import { supabase } from '@/lib/supabase';

interface NewClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClientCreated: (client: Client) => void;
}

export function NewClientModal({ isOpen, onClose, onClientCreated }: NewClientModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    google_customer_id: '',
    login_customer_id: '1460335029',
    cpa_target: 10,
    roas_target: 4,
    platform: 'woocommerce'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.slug || !formData.google_customer_id) {
      setError('Por favor, completa los campos obligatorios.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { data, error: supaErr } = await supabase
        .from('clients')
        .insert([{
          ...formData,
          cpa_target: Number(formData.cpa_target),
          roas_target: Number(formData.roas_target)
        }])
        .select()
        .single();

      if (supaErr) throw supaErr;
      if (data) {
        onClientCreated(data as Client);
        onClose();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al crear la tienda en Supabase';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Alta de Nueva Tienda / Cliente</h3>
              <p className="text-xs text-zinc-400">Vincular tienda al MCC de Endtropia (1460335029)</p>
            </div>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-rose-950/40 border border-rose-500/30 text-rose-300 px-3 py-2 rounded-xl text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Nombre Comercial *</label>
              <input
                type="text"
                required
                placeholder="Ej. Zomvy Store"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Slug / Identificador *</label>
              <input
                type="text"
                required
                placeholder="ej. zomvy"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().trim() })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Google Ads Customer ID *</label>
              <input
                type="text"
                required
                placeholder="Ej. 1234567890 (sin guiones)"
                value={formData.google_customer_id}
                onChange={(e) => setFormData({ ...formData, google_customer_id: e.target.value.replace(/-/g, '').trim() })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">MCC Login Customer ID</label>
              <input
                type="text"
                disabled
                value={formData.login_customer_id}
                className="w-full bg-zinc-900/50 border border-zinc-800/60 rounded-xl px-3 py-2 text-sm text-zinc-400 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">CPA Objetivo (€)</label>
              <input
                type="number"
                step="0.5"
                value={formData.cpa_target}
                onChange={(e) => setFormData({ ...formData, cpa_target: Number(e.target.value) })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">ROAS Objetivo (x)</label>
              <input
                type="number"
                step="0.1"
                value={formData.roas_target}
                onChange={(e) => setFormData({ ...formData, roas_target: Number(e.target.value) })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md shadow-indigo-600/30 disabled:opacity-50"
            >
              {isSubmitting ? 'Guardando...' : 'Crear Tienda'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

