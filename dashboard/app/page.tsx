'use client';

import React, { useState } from 'react';
import { useDashboardData } from '@/lib/useDashboardData';
import { useDashboardActions } from '@/lib/useDashboardActions';
import { exportExecutiveReportCSV } from '@/lib/exportReport';
import { Navbar } from '@/components/Navbar';
import { ReconciliationOverview } from '@/components/ReconciliationOverview';
import { DashboardTabsNav, TabType } from '@/components/DashboardTabsNav';
import { TermsAuditTab } from '@/components/TermsAuditTab';
import { KeywordsInventoryTab } from '@/components/KeywordsInventoryTab';
import { AssetsAndGoalsTab } from '@/components/AssetsAndGoalsTab';
import { CampaignsTab } from '@/components/CampaignsTab';
import { AttributionTab } from '@/components/AttributionTab';
import { ExecutiveAnnualTab } from '@/components/ExecutiveAnnualTab';
import { NewClientModal } from '@/components/NewClientModal';

export default function Dashboard() {
  const {
    clients,
    selectedClient,
    setSelectedClient,
    loadClients,
    loadClientData,
    terms,
    setTerms,
    campaigns,
    reconciliation,
    orders,
    biddingKeywords,
    setBiddingKeywords,
    negativeKeywords,
    assets,
    setAssets,
    conversionGoals,
    auctionInsights,
    deviceDayparting,
    setDeviceDayparting,
    pmaxListings,
    hourlyDayparting,
    setHourlyDayparting,
    isRefreshing
  } = useDashboardData();

  const {
    isApplying,
    isPausingKeyword,
    isApplyingCopy,
    isSyncingAds,
    isShielding,
    isSendingTelegram,
    successMessage,
    errorMessage,
    setSuccessMessage,
    setErrorMessage,
    handleToggleTerm,
    handleToggleAll,
    handleChangeMatchType,
    handleEditTargetKeyword,
    handleAddCustomNegative,
    handleApplySelection,
    handleScaleTerm,
    handleScaleBulk,
    handleAiAudit,
    handleToggleKeywordStatus,
    handleApplyAssetCopy,
    handleSyncGoogleAds,
    handleUpdateDeviceModifier,
    handleUpdateBudget,
    handleSyncAudience,
    handleApplyNightShield,
    handleSendTelegramTest
  } = useDashboardActions({
    selectedClient,
    terms,
    setTerms,
    biddingKeywords,
    setBiddingKeywords,
    assets,
    setAssets,
    deviceDayparting,
    setDeviceDayparting,
    hourlyDayparting,
    setHourlyDayparting,
    loadClientData
  });

  const [activeTab, setActiveTab] = useState<TabType>('audit');
  const [isNewStoreOpen, setIsNewStoreOpen] = useState(false);

  const handleExportCSV = () => {
    exportExecutiveReportCSV({
      client: selectedClient,
      reconciliation,
      campaigns,
      terms,
      biddingKeywords
    });
    setSuccessMessage('Informe ejecutivo CSV descargado con éxito.');
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col font-sans">
      <Navbar
        clients={clients}
        selectedClient={selectedClient}
        onSelectClient={setSelectedClient}
        onOpenNewStoreModal={() => setIsNewStoreOpen(true)}
        onRefresh={() => selectedClient && loadClientData(selectedClient.id)}
        isRefreshing={isRefreshing}
        onSyncGoogleAds={handleSyncGoogleAds}
        isSyncing={isSyncingAds}
        onExportReport={handleExportCSV}
        onSendTelegramTest={handleSendTelegramTest}
        isSendingTelegram={isSendingTelegram}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <ReconciliationOverview reconciliation={reconciliation} client={selectedClient} />

        {/* Global Feedback Banners for ALL tabs */}
        {successMessage && (
          <div className="bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-2xl flex items-center justify-between text-xs animate-in fade-in duration-200 shadow-lg">
            <span>{successMessage}</span>
            <button onClick={() => setSuccessMessage(null)} className="text-emerald-400 hover:text-white font-bold ml-2">✕</button>
          </div>
        )}
        {errorMessage && (
          <div className="bg-rose-950/80 border border-rose-500/50 text-rose-300 px-4 py-3 rounded-2xl flex items-center justify-between text-xs animate-in fade-in duration-200 shadow-lg">
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage(null)} className="text-rose-400 hover:text-white font-bold ml-2">✕</button>
          </div>
        )}

        <DashboardTabsNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          termsCount={terms.length}
          keywordsCount={biddingKeywords.length}
          assetsCount={assets.length}
          campaignsCount={campaigns.length}
          ordersCount={orders.length}
        />

        {activeTab === 'audit' && (
          <TermsAuditTab
            terms={terms}
            onToggleTerm={handleToggleTerm}
            onToggleAll={handleToggleAll}
            onChangeMatchType={handleChangeMatchType}
            onEditTargetKeyword={handleEditTargetKeyword}
            onAddCustomNegative={handleAddCustomNegative}
            onScaleTerm={handleScaleTerm}
            onScaleBulk={handleScaleBulk}
            onApplySelection={handleApplySelection}
            onAiAudit={handleAiAudit}
            isApplying={isApplying}
            successMessage={null}
            errorMessage={null}
          />
        )}

        {activeTab === 'keywords' && (
          <KeywordsInventoryTab
            biddingKeywords={biddingKeywords}
            negativeKeywords={negativeKeywords}
            cpaTarget={selectedClient?.cpa_target || 10}
            onToggleKeywordStatus={handleToggleKeywordStatus}
            isPausing={isPausingKeyword}
          />
        )}

        {activeTab === 'assets' && (
          <AssetsAndGoalsTab
            assets={assets}
            conversionGoals={conversionGoals}
            onApplyAssetCopy={handleApplyAssetCopy}
            isApplyingCopy={isApplyingCopy}
          />
        )}

        {activeTab === 'campaigns' && (
          <CampaignsTab
            campaigns={campaigns}
            client={selectedClient}
            auctionInsights={auctionInsights}
            deviceDayparting={deviceDayparting}
            pmaxListings={pmaxListings}
            hourlyDayparting={hourlyDayparting}
            onUpdateDeviceModifier={handleUpdateDeviceModifier}
            onUpdateBudget={handleUpdateBudget}
            onSyncAudience={handleSyncAudience}
            onApplyNightShield={handleApplyNightShield}
            isShielding={isShielding}
          />
        )}

        {activeTab === 'attribution' && (
          <AttributionTab orders={orders} />
        )}

        {activeTab === 'pnl' && (
          <ExecutiveAnnualTab
            orders={orders}
            campaigns={campaigns}
            clientId={selectedClient?.id}
          />
        )}
      </main>

      <NewClientModal
        isOpen={isNewStoreOpen}
        onClose={() => setIsNewStoreOpen(false)}
        onClientCreated={(client) => {
          setSelectedClient(client);
          loadClients();
        }}
      />
    </div>
  );
}
