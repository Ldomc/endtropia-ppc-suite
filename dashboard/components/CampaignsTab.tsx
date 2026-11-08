'use client';

import React, { useState } from 'react';
import { CampaignMetric, Client, AuctionInsightItem, DeviceDaypartingItem, PMaxListingGroupItem, HourlyDaypartingItem } from '@/types';
import { BarChart3, AlertTriangle, CheckCircle2, DollarSign, Users, Loader2 } from 'lucide-react';
import { DeviceBiddingTable } from '@/components/DeviceBiddingTable';
import { BudgetModal } from '@/components/BudgetModal';
import { AuctionInsightsTable } from '@/components/AuctionInsightsTable';
import { PMaxAuditTable } from '@/components/PMaxAuditTable';
import { DaypartingShield } from '@/components/DaypartingShield';

interface CampaignsTabProps {
  campaigns: CampaignMetric[];
  client: Client | null;
  auctionInsights?: AuctionInsightItem[];
  deviceDayparting?: DeviceDaypartingItem[];
  pmaxListings?: PMaxListingGroupItem[];
  hourlyDayparting?: HourlyDaypartingItem[];
  onUpdateDeviceModifier?: (deviceType: 'MOBILE' | 'DESKTOP' | 'TABLET', newModifier: number) => Promise<void>;
  onUpdateBudget?: (campaignId: string, campaignName: string, newBudget: number) => Promise<void>;
  onSyncAudience?: () => Promise<void>;
  onApplyNightShield?: () => Promise<void>;
  isShielding?: boolean;
}

export function CampaignsTab({
  campaigns,
  client,
  auctionInsights = [],
  deviceDayparting = [],
  pmaxListings = [],
  hourlyDayparting = [],
  onUpdateDeviceModifier,
  onUpdateBudget,
  onSyncAudience,
  onApplyNightShield,
  isShielding = false
}: CampaignsTabProps) {
  const [selectedCampaignForBudget, setSelectedCampaignForBudget] = useState<CampaignMetric | null>(null);
  const [updatingDevice, setUpdatingDevice] = useState<string | null>(null);
  const [isSyncingAudience, setIsSyncingAudience] = useState(false);

  const cpaTarget = client?.cpa_target || 10;
  const totalCost = campaigns.reduce((acc, c) => acc + Number(c.cost || 0), 0);
  const totalClicks = campaigns.reduce((acc, c) => acc + Number(c.clicks || 0), 0);
  const totalConv = campaigns.reduce((acc, c) => acc + Number(c.conversions_reported || 0), 0);
  const totalRevenue = campaigns.reduce((acc, c) => acc + Number(c.conversions_value_reported || 0), 0);
  const avgCPA = totalConv > 0 ? (totalCost / totalConv) : null;
  const avgROAS = totalCost > 0 ? (totalRevenue / totalCost) : 0;

  const handleDeviceModifierChange = async (deviceType: 'MOBILE' | 'DESKTOP' | 'TABLET', newModifier: number) => {
    if (!onUpdateDeviceModifier) return;
    setUpdatingDevice(deviceType);
    try {
      await onUpdateDeviceModifier(deviceType, newModifier);
    } finally {
      setUpdatingDevice(null);
    }
  };

  const handleAudienceSync = async () => {
    if (!onSyncAudience) return;
    setIsSyncingAudience(true);
    try {
      await onSyncAudience();
    } finally {
      setIsSyncingAudience(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl">
          <p className="text-xs font-medium text-zinc-400">Gasto Total (7d)</p>
          <p className="text-2xl font-bold text-white mt-1">{totalCost.toFixed(2)} €</p>
          <p className="text-[11px] text-zinc-500 mt-1">{totalClicks} clics acumulados</p>
        </div>

        <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl">
          <p className="text-xs font-medium text-zinc-400">Conversiones Reportadas</p>
          <p className="text-2xl font-bold text-white mt-1">{totalConv.toFixed(1)}</p>
          <p className="text-[11px] text-emerald-400 mt-1">Reportadas por Google Ads</p>
        </div>

        <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl">
          <p className="text-xs font-medium text-zinc-400">CPA Medio</p>
          <p className={`text-2xl font-bold mt-1 ${avgCPA && avgCPA > cpaTarget ? 'text-amber-400' : 'text-emerald-400'}`}>
            {avgCPA ? `${avgCPA.toFixed(2)} €` : 'Sin compras'}
          </p>
          <p className="text-[11px] text-zinc-500 mt-1">Objetivo cliente: {cpaTarget} €</p>
        </div>

        <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl">
          <p className="text-xs font-medium text-zinc-400">ROAS Reportado</p>
          <p className="text-2xl font-bold text-white mt-1">{avgROAS.toFixed(2)}x</p>
          <p className="text-[11px] text-zinc-500 mt-1">{totalRevenue.toFixed(2)} € en valor</p>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="border border-zinc-800/80 rounded-2xl overflow-hidden bg-zinc-950/60 shadow-xl">
        <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Desglose Individual de Campañas Activas</h3>
            <span className="text-xs text-zinc-500">({campaigns.length} activas)</span>
          </div>

          <div className="flex items-center gap-2">
            {onSyncAudience && (
              <button
                onClick={handleAudienceSync}
                disabled={isSyncingAudience}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded-xl text-xs font-semibold transition disabled:opacity-50"
              >
                {isSyncingAudience ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Users className="w-3.5 h-3.5 text-indigo-400" />}
                <span>Sincronizar Audiencia VIP</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/20 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                <th className="py-3 px-4">Campaña</th>
                <th className="py-3 px-4 text-right">Gasto</th>
                <th className="py-3 px-4 text-right">Clics / CTR</th>
                <th className="py-3 px-4 text-right">Conv.</th>
                <th className="py-3 px-4 text-right">CPA</th>
                <th className="py-3 px-4 text-center">Salud</th>
                <th className="py-3 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
              {campaigns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-zinc-500 text-sm">
                    No hay métricas registradas para este cliente aún.
                  </td>
                </tr>
              ) : (
                campaigns.map((c) => {
                  const conv = Number(c.conversions_reported || 0);
                  const cost = Number(c.cost || 0);
                  const cpa = conv > 0 ? (cost / conv) : null;
                  const isCritical = !cpa || cpa > cpaTarget * 1.5;
                  const isWarning = cpa && cpa > cpaTarget;

                  return (
                    <tr key={c.id} className="hover:bg-zinc-900/30 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-white">
                        <div className="flex flex-col">
                          <span>{c.campaign_name}</span>
                          <span className="text-[11px] text-zinc-500 font-mono">ID: {c.campaign_id}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-zinc-200">
                        {cost.toFixed(2)} €
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-zinc-200">{c.clicks}</span>
                          <span className="text-[11px] text-zinc-500">CTR: {(Number(c.ctr || 0) * 100).toFixed(2)}%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-zinc-200">
                        {conv.toFixed(1)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold">
                        <span className={isCritical ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-emerald-400'}>
                          {cpa ? `${cpa.toFixed(2)} €` : 'Sin compras'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {isCritical ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            <AlertTriangle className="w-3 h-3" /> Crítica
                          </span>
                        ) : isWarning ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            Revisar
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="w-3 h-3" /> Saludable
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedCampaignForBudget(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-700/40 rounded-lg text-xs font-semibold transition"
                        >
                          <DollarSign className="w-3 h-3 text-indigo-400" />
                          <span>Ajustar Presupuesto</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PMax Listing Groups Section */}
      <PMaxAuditTable pmaxListings={pmaxListings} />

      {/* Hourly Dayparting & Night Shield Section */}
      <DaypartingShield
        hourlyDayparting={hourlyDayparting}
        onApplyNightShield={onApplyNightShield || (async () => {})}
        isShielding={isShielding}
      />

      {/* Auction Insights & Device Bidding */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AuctionInsightsTable auctionInsights={auctionInsights} />
        <DeviceBiddingTable
          deviceDayparting={deviceDayparting}
          onUpdateModifier={handleDeviceModifierChange}
          updatingDevice={updatingDevice}
        />
      </div>

      {/* Budget Modal */}
      <BudgetModal
        isOpen={Boolean(selectedCampaignForBudget)}
        onClose={() => setSelectedCampaignForBudget(null)}
        campaign={selectedCampaignForBudget}
        clientId={client?.id || ''}
        onConfirmBudget={onUpdateBudget || (async () => {})}
      />
    </div>
  );
}
