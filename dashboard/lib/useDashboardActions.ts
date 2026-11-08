'use client';

import { useState } from 'react';
import { Client, SearchTermAudit, BiddingKeyword, AdAssetView, DeviceDaypartingItem, HourlyDaypartingItem } from '@/types';
import {
  toggleKeywordStatus,
  updateAdAssetCopy,
  syncGoogleAdsInventory,
  updateDeviceBidModifier,
  updateCampaignBudget,
  syncCustomerMatchAudience,
  applyNightShield,
  sendTestTelegramReport
} from '@/lib/dashboard-api';
import { useTermAuditActions } from '@/lib/useTermAuditActions';

interface UseDashboardActionsProps {
  selectedClient: Client | null;
  terms: SearchTermAudit[];
  setTerms: React.Dispatch<React.SetStateAction<SearchTermAudit[]>>;
  biddingKeywords: BiddingKeyword[];
  setBiddingKeywords: React.Dispatch<React.SetStateAction<BiddingKeyword[]>>;
  assets: AdAssetView[];
  setAssets: React.Dispatch<React.SetStateAction<AdAssetView[]>>;
  deviceDayparting: DeviceDaypartingItem[];
  setDeviceDayparting: React.Dispatch<React.SetStateAction<DeviceDaypartingItem[]>>;
  hourlyDayparting: HourlyDaypartingItem[];
  setHourlyDayparting: React.Dispatch<React.SetStateAction<HourlyDaypartingItem[]>>;
  loadClientData: (clientId: string) => Promise<void>;
}

export function useDashboardActions({
  selectedClient,
  terms,
  setTerms,
  setBiddingKeywords,
  setAssets,
  setDeviceDayparting,
  setHourlyDayparting,
  loadClientData
}: UseDashboardActionsProps) {
  const [isApplying, setIsApplying] = useState(false);
  const [isPausingKeyword, setIsPausingKeyword] = useState(false);
  const [isApplyingCopy, setIsApplyingCopy] = useState(false);
  const [isSyncingAds, setIsSyncingAds] = useState(false);
  const [isShielding, setIsShielding] = useState(false);
  const [isSendingTelegram, setIsSendingTelegram] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 6000);
  };

  const showError = (err: unknown, fallback: string) => {
    setErrorMessage(err instanceof Error ? err.message : fallback);
    setTimeout(() => setErrorMessage(null), 8000);
  };

  // 1. Delegar acciones de términos al hook especializado
  const termActions = useTermAuditActions({
    selectedClient,
    terms,
    setTerms,
    loadClientData,
    setIsApplying,
    showSuccess,
    showError
  });

  // 2. Keyword Inventory Actions
  const handleToggleKeywordStatus = async (kw: BiddingKeyword) => {
    if (!selectedClient) return;
    setIsPausingKeyword(true);
    try {
      const isCurrentlyPaused = kw.status.toLowerCase().includes('paus');
      const action = isCurrentlyPaused ? 'ENABLE' : 'PAUSE';
      await toggleKeywordStatus(
        selectedClient.id,
        selectedClient.google_customer_id,
        kw.id,
        kw.keyword,
        kw.status,
        '13880548551',
        kw.adGroupId,
        kw.criterionId,
        kw.resourceName
      );
      const newStatus = action === 'PAUSE' ? 'Pausada' : 'Apto';
      setBiddingKeywords(prev => prev.map(k => k.id === kw.id ? { ...k, status: newStatus } : k));
      showSuccess(`Palabra "${kw.keyword}" ${newStatus === 'Pausada' ? 'PAUSADA' : 'HABILITADA'} en Google Ads.`);
    } catch (err) {
      showError(err, 'Error al cambiar estado de palabra');
    } finally {
      setIsPausingKeyword(false);
    }
  };

  // 3. Creative Asset Copy Actions
  const handleApplyAssetCopy = async (asset: AdAssetView) => {
    if (!selectedClient || !asset.suggestedReplacement) return;
    setIsApplyingCopy(true);
    try {
      await updateAdAssetCopy(
        selectedClient.id,
        selectedClient.google_customer_id,
        asset.id,
        asset.text,
        asset.suggestedReplacement,
        asset.type
      );
      setAssets(prev => prev.map(a => a.id === asset.id ? {
        ...a,
        text: asset.suggestedReplacement!,
        performanceLabel: 'GOOD',
        suggestedReplacement: undefined,
        replacementReason: undefined
      } : a));
      showSuccess(`¡Copy de ${asset.type === 'HEADLINE' ? 'Título' : 'Descripción'} actualizado con éxito en Google Ads!`);
    } catch (err) {
      showError(err, 'Error al actualizar copy');
    } finally {
      setIsApplyingCopy(false);
    }
  };

  // 4. Inventory Sync
  const handleSyncGoogleAds = async () => {
    if (!selectedClient) return;
    setIsSyncingAds(true);
    try {
      const res = await syncGoogleAdsInventory(selectedClient.id);
      showSuccess(res.message || '¡Inventario sincronizado con éxito desde Google Ads API v26!');
      await loadClientData(selectedClient.id);
    } catch (err) {
      showError(err, 'Error al sincronizar con Google Ads');
    } finally {
      setIsSyncingAds(false);
    }
  };

  // 5. Device Bid Modifier Action
  const handleUpdateDeviceModifier = async (deviceType: 'MOBILE' | 'DESKTOP' | 'TABLET', newModifier: number) => {
    if (!selectedClient) return;
    try {
      const res = await updateDeviceBidModifier(selectedClient.id, deviceType, newModifier);
      setDeviceDayparting(prev => prev.map(d => d.deviceType === deviceType ? { ...d, bidModifier: newModifier } : d));
      showSuccess(res.message || `Ajuste de puja en ${deviceType} actualizado en Google Ads.`);
    } catch (err) {
      showError(err, 'Error al modificar puja de dispositivo');
      throw err;
    }
  };

  // 6. Campaign Budget Action
  const handleUpdateBudget = async (campaignId: string, campaignName: string, newBudget: number) => {
    if (!selectedClient) return;
    try {
      const res = await updateCampaignBudget(selectedClient.id, newBudget, campaignId, campaignName);
      showSuccess(res.message || `Presupuesto diario actualizado a ${newBudget} €/día.`);
      await loadClientData(selectedClient.id);
    } catch (err) {
      showError(err, 'Error al actualizar presupuesto diario');
      throw err;
    }
  };

  // 7. Audience Customer Match Sync Action
  const handleSyncAudience = async () => {
    if (!selectedClient) return;
    try {
      const res = await syncCustomerMatchAudience(selectedClient.id);
      showSuccess(res.message || 'Audiencia Customer Match sincronizada con Google Ads.');
    } catch (err) {
      showError(err, 'Error al sincronizar Customer Match');
    }
  };

  // 8. Night Shield Action
  const handleApplyNightShield = async () => {
    if (!selectedClient) return;
    setIsShielding(true);
    try {
      const res = await applyNightShield(selectedClient.id);
      setHourlyDayparting(prev => prev.map(h => h.isNightFugue ? { ...h, currentBidModifier: -0.50 } : h));
      showSuccess(res.message || 'Escudo Nocturno activado (-50% en madrugadas).');
    } catch (err) {
      showError(err, 'Error al activar Escudo Nocturno');
    } finally {
      setIsShielding(false);
    }
  };

  // 9. Send Test Telegram Report Action
  const handleSendTelegramTest = async () => {
    setIsSendingTelegram(true);
    try {
      const res = await sendTestTelegramReport();
      showSuccess(res.message || '¡Reporte matutino de prueba enviado a Telegram!');
    } catch (err) {
      showError(err, 'Error al enviar a Telegram');
    } finally {
      setIsSendingTelegram(false);
    }
  };

  return {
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
    ...termActions,
    handleToggleKeywordStatus,
    handleApplyAssetCopy,
    handleSyncGoogleAds,
    handleUpdateDeviceModifier,
    handleUpdateBudget,
    handleSyncAudience,
    handleApplyNightShield,
    handleSendTelegramTest
  };
}
