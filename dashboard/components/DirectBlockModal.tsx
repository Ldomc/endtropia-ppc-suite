'use client';

import React, { useState } from 'react';
import { Ban, X } from 'lucide-react';

interface DirectBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (keyword: string, matchType: 'PHRASE' | 'EXACT') => Promise<void>;
  isSubmitting: boolean;
}

export function DirectBlockModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting
}: DirectBlockModalProps) {
  const [keyword, setKeyword] = useState('');
  const [matchType, setMatchType] = useState<'PHRASE' | 'EXACT'>('PHRASE');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    await onSubmit(keyword.trim(), matchType);
    setKeyword('');
    onClose();
  };

  return (
    <div className="bg-zinc-950/80 border border-zinc-800 p-4 rounded-xl animate-in fade-in duration-150">
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Ban className="w-4 h-4 text-rose-400" />
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Bloquear Palabra Clave en Google Ads</h4>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Ej: foto, fotos, manual, fundas..."
          className="flex-1 bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500 font-mono"
          disabled={isSubmitting}
          autoFocus
        />

        <div className="flex items-center gap-2">
          <select
            value={matchType}
            onChange={(e) => setMatchType(e.target.value as 'PHRASE' | 'EXACT')}
            className="bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-rose-500"
            disabled={isSubmitting}
          >
            <option value="PHRASE">Frase [PHRASE]</option>
            <option value="EXACT">Exacta [EXACT]</option>
          </select>

          <button
            type="submit"
            disabled={isSubmitting || !keyword.trim()}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-colors disabled:opacity-50 shrink-0"
          >
            {isSubmitting ? 'Bloqueando...' : 'Bloquear en Ads'}
          </button>
        </div>
      </form>
      <p className="mt-2 text-[11px] text-zinc-400">
        Crea la exclusión a nivel campaña. Con concordancia de Frase, cualquier búsqueda que contenga esta palabra quedará eliminada.
      </p>
    </div>
  );
}

