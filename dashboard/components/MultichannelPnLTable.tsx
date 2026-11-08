'use client';

import React from 'react';
import { Plus, TrendingUp, Sparkles, ShoppingCart, DollarSign } from 'lucide-react';
import { OrderAttribution, CampaignMetric, ChannelExpense } from '@/types';

interface MultichannelPnLTableProps {
  orders: OrderAttribution[];
  campaigns: CampaignMetric[];
  expenses: ChannelExpense[];
  onAddInvoice: () => void;
}

export function MultichannelPnLTable({
  orders,
  campaigns,
  expenses,
  onAddInvoice
}: MultichannelPnLTableProps) {
  // 1. Agrupar pedidos pagados por canal
  const channelData: Record<string, {
    title: string;
    type: 'PPC' | 'MARKETPLACE' | 'ORGANIC';
    ordersCount: number;
    revenue: number;
    cost: number;
  }> = {
    'google_ads': { title: 'Google Ads (Search & PMax)', type: 'PPC', ordersCount: 0, revenue: 0, cost: 0 },
    'idealo': { title: 'Idealo Marketplace', type: 'MARKETPLACE', ordersCount: 0, revenue: 0, cost: 0 },
    'google_organic': { title: 'Google Orgánico (SEO)', type: 'ORGANIC', ordersCount: 0, revenue: 0, cost: 0 },
    'ai_engines': { title: 'Motores IA (ChatGPT / Perplexity)', type: 'ORGANIC', ordersCount: 0, revenue: 0, cost: 0 },
    'direct': { title: 'Directo / Clientes Recurrentes', type: 'ORGANIC', ordersCount: 0, revenue: 0, cost: 0 },
    'other': { title: 'Otros Canales & Referrals', type: 'ORGANIC', ordersCount: 0, revenue: 0, cost: 0 }
  };

  // Coste de Google Ads
  channelData['google_ads'].cost = campaigns.reduce((sum, c) => sum + (Number(c.cost) || 0), 0);

  // Costes de facturas de Marketplaces
  expenses.forEach(exp => {
    const slug = exp.channel_slug.toLowerCase();
    if (channelData[slug]) {
      channelData[slug].cost += Number(exp.cost_eur) || 0;
    } else {
      channelData[slug] = {
        title: exp.channel_name || slug,
        type: 'MARKETPLACE',
        ordersCount: 0,
        revenue: 0,
        cost: Number(exp.cost_eur) || 0
      };
    }
  });

  // Distribuir ingresos de pedidos
  orders.forEach(o => {
    const isPaid = o.estado === 'processing' || o.estado === 'completed';
    if (!isPaid) return;

    const rev = Number(o.revenue) || 0;
    const p1 = (o.first_platform || '').toLowerCase();
    const p2 = (o.last_platform || '').toLowerCase();

    if (p1.includes('google ads') || p2.includes('google ads') || Boolean(o.click_id)) {
      channelData['google_ads'].ordersCount++;
      channelData['google_ads'].revenue += rev;
    } else if (p1.includes('idealo') || p2.includes('idealo')) {
      channelData['idealo'].ordersCount++;
      channelData['idealo'].revenue += rev;
    } else if (p1.includes('orgánico') || p1.includes('organico') || p1.includes('google')) {
      channelData['google_organic'].ordersCount++;
      channelData['google_organic'].revenue += rev;
    } else if (p1.includes('chatgpt') || p1.includes('perplexity') || p1.includes('claude')) {
      channelData['ai_engines'].ordersCount++;
      channelData['ai_engines'].revenue += rev;
    } else if (p1.includes('directo')) {
      channelData['direct'].ordersCount++;
      channelData['direct'].revenue += rev;
    } else {
      channelData['other'].ordersCount++;
      channelData['other'].revenue += rev;
    }
  });

  const channelsList = Object.values(channelData).filter(c => c.ordersCount > 0 || c.cost > 0);

  return (
    <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Cuenta de Resultados por Canal & Marketplace</h3>
            <p className="text-xs text-zinc-400">Cruce de facturación de WooCommerce con gasto en Ads y facturas de marketplaces</p>
          </div>
        </div>

        <button
          onClick={onAddInvoice}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 font-semibold transition-all text-xs shrink-0"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>+ Registrar Factura de Marketplace</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400 font-semibold uppercase tracking-wider text-[10px] bg-zinc-950/40">
              <th className="py-3 px-4">Canal / Marketplace</th>
              <th className="py-3 px-4">Tipo</th>
              <th className="py-3 px-4 text-right">Pedidos Cobrados</th>
              <th className="py-3 px-4 text-right">Facturación Real</th>
              <th className="py-3 px-4 text-right">Inversión / Factura</th>
              <th className="py-3 px-4 text-right">ROAS Real</th>
              <th className="py-3 px-4 text-right">CPA Real</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 font-mono text-[11px]">
            {channelsList.map((ch, idx) => {
              const roas = ch.cost > 0 ? (ch.revenue / ch.cost).toFixed(2) + 'x' : '100% Margen (Gratis)';
              const cpa = ch.ordersCount > 0 && ch.cost > 0 ? (ch.cost / ch.ordersCount).toFixed(2) + ' €' : '0,00 €';

              return (
                <tr key={idx} className="hover:bg-zinc-900/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-white font-sans flex items-center gap-2">
                    {ch.type === 'ORGANIC' ? (
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : ch.type === 'MARKETPLACE' ? (
                      <ShoppingCart className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    ) : (
                      <DollarSign className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    )}
                    <span>{ch.title}</span>
                  </td>
                  <td className="py-3 px-4 font-sans">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      ch.type === 'ORGANIC'
                        ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40'
                        : ch.type === 'MARKETPLACE'
                        ? 'bg-amber-950/60 text-amber-400 border border-amber-800/40'
                        : 'bg-indigo-950/60 text-indigo-400 border border-indigo-800/40'
                    }`}>
                      {ch.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-zinc-200">
                    {ch.ordersCount}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-white">
                    {ch.revenue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
                  </td>
                  <td className="py-3 px-4 text-right text-zinc-300">
                    {ch.cost > 0 ? `${ch.cost.toLocaleString('es-ES', { minimumFractionDigits: 2 })} €` : '0,00 €'}
                  </td>
                  <td className="py-3 px-4 text-right font-bold font-sans">
                    <span className={ch.cost > 0 ? 'text-emerald-400' : 'text-emerald-300'}>
                      {roas}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-amber-300 font-bold">
                    {cpa}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
