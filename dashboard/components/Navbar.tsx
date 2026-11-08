'use client';

import React from 'react';
import { Store, Plus, RefreshCw, Download, Send, Loader2 } from 'lucide-react';
import { Client } from '@/types';

interface NavbarProps {
  clients: Client[];
  selectedClient: Client | null;
  onSelectClient: (client: Client) => void;
  onOpenNewStoreModal: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onSyncGoogleAds?: () => void;
  isSyncing?: boolean;
  onExportReport?: () => void;
  onSendTelegramTest?: () => void;
  isSendingTelegram?: boolean;
}

export function Navbar({
  clients,
  selectedClient,
  onSelectClient,
  onOpenNewStoreModal,
  onRefresh,
  isRefreshing,
  onSyncGoogleAds,
  isSyncing,
  onExportReport,
  onSendTelegramTest,
  isSendingTelegram = false
}: NavbarProps) {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 via-indigo-600 to-amber-500 p-[1.5px] shadow-lg shadow-indigo-500/10">
            <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center font-bold text-white text-base tracking-wider">
              E
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white text-lg tracking-tight">Endtropia</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                AI Suite
              </span>
            </div>
            <p className="text-xs text-zinc-400 hidden sm:block">Google Ads Multi-Tenant & Closed-Loop Attribution</p>
          </div>
        </div>

        {/* Client Selector & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors disabled:opacity-50"
            title="Actualizar datos"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-indigo-400' : ''}`} />
          </button>

          {onSyncGoogleAds && (
            <button
              onClick={onSyncGoogleAds}
              disabled={isSyncing || isRefreshing}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-purple-500/30 bg-purple-950/30 text-purple-300 hover:bg-purple-900/50 hover:text-white text-xs font-semibold transition-all disabled:opacity-50"
              title="Sincronizar inventario completo desde Google Ads API v26"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-purple-400' : 'text-purple-400'}`} />
              <span className="hidden md:inline">{isSyncing ? 'Sincronizando...' : 'Sincronizar Ads'}</span>
            </button>
          )}

          {onExportReport && (
            <button
              onClick={onExportReport}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-900/50 hover:text-white text-xs font-semibold transition-all"
              title="Descargar informe de reconciliación en CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">Exportar CSV</span>
            </button>
          )}

          {onSendTelegramTest && (
            <button
              onClick={onSendTelegramTest}
              disabled={isSendingTelegram}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-sky-500/30 bg-sky-950/30 text-sky-300 hover:bg-sky-900/50 hover:text-white text-xs font-semibold transition-all disabled:opacity-50"
              title="Probar envío del reporte matutino a Telegram"
            >
              {isSendingTelegram ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
              ) : (
                <Send className="w-3.5 h-3.5 text-sky-400" />
              )}
              <span className="hidden lg:inline">Test Telegram</span>
            </button>
          )}

          {/* Client Dropdown */}
          <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700/80 rounded-xl px-2.5 py-1.5 shadow-sm">
            <Store className="w-4 h-4 text-indigo-400 shrink-0" />
            <select
              value={selectedClient?.id || ''}
              onChange={(e) => {
                const found = clients.find(c => c.id === e.target.value);
                if (found) onSelectClient(found);
              }}
              className="bg-zinc-900 text-sm text-zinc-100 font-semibold focus:outline-none cursor-pointer pr-2 appearance-auto"
            >
              {clients.length === 0 ? (
                <option value="" disabled className="bg-zinc-900 text-zinc-400">
                  Cargando tiendas...
                </option>
              ) : (
                clients.map((c) => (
                  <option key={c.id} value={c.id} className="bg-zinc-900 text-white py-1">
                    {c.name} ({c.slug})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Add Store Button */}
          <button
            onClick={onOpenNewStoreModal}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-all shadow-sm shadow-indigo-600/30 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Añadir Tienda</span>
          </button>
        </div>
      </div>
    </header>
  );
}
