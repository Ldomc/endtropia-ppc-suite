'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Client,
  SearchTermAudit,
  CampaignMetric,
  DailyReconciliation,
  OrderAttribution,
  BiddingKeyword,
  NegativeKeywordItem,
  AdAssetView,
  ConversionGoal,
  AuctionInsightItem,
  DeviceDaypartingItem,
  PMaxListingGroupItem,
  HourlyDaypartingItem
} from '@/types';
import { INITIAL_CLIENT, extractRootNegative } from '@/lib/helpers';

export function useDashboardData() {
  const [clients, setClients] = useState<Client[]>([INITIAL_CLIENT]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(INITIAL_CLIENT);

  const [terms, setTerms] = useState<SearchTermAudit[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignMetric[]>([]);
  const [reconciliation, setReconciliation] = useState<DailyReconciliation | null>(null);
  const [orders, setOrders] = useState<OrderAttribution[]>([]);
  const [biddingKeywords, setBiddingKeywords] = useState<BiddingKeyword[]>([]);
  const [negativeKeywords, setNegativeKeywords] = useState<NegativeKeywordItem[]>([]);
  const [assets, setAssets] = useState<AdAssetView[]>([]);
  const [conversionGoals, setConversionGoals] = useState<ConversionGoal[]>([]);
  const [auctionInsights, setAuctionInsights] = useState<AuctionInsightItem[]>([]);
  const [deviceDayparting, setDeviceDayparting] = useState<DeviceDaypartingItem[]>([]);
  const [pmaxListings, setPmaxListings] = useState<PMaxListingGroupItem[]>([]);
  const [hourlyDayparting, setHourlyDayparting] = useState<HourlyDaypartingItem[]>([]);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadClients = useCallback(async () => {
    try {
      const resp = await fetch('/api/clients');
      if (!resp.ok) return;
      const json = await resp.json();
      if (json.clients?.length > 0) {
        setClients(json.clients as Client[]);
        setSelectedClient(prev => prev ? (json.clients.find((c: Client) => c.id === prev.id) || json.clients[0]) : json.clients[0]);
      }
    } catch (err) {
      console.error('Error al cargar clients:', err);
    }
  }, []);

  const loadClientData = useCallback(async (clientId: string) => {
    setIsRefreshing(true);
    setErrorMessage(null);
    try {
      const [dataFetch, invFetch] = await Promise.all([
        fetch(`/api/client-data?clientId=${clientId}`),
        fetch(`/api/google-ads/inventory?clientId=${clientId}`)
      ]);
      const dataRes = dataFetch.ok ? await dataFetch.json() : null;
      const invRes = invFetch.ok ? await invFetch.json() : null;

      if (dataRes?.terms) {
        setTerms(dataRes.terms.map((t: SearchTermAudit) => ({
          ...t,
          target_keyword: extractRootNegative(t.search_term, t.ai_reason),
          selected: t.is_flagged_negative && t.status === 'PENDING',
          match_type: t.status === 'OPPORTUNITY' ? 'EXACT' : 'PHRASE'
        })));
      }
      if (dataRes?.campaigns) setCampaigns(dataRes.campaigns as CampaignMetric[]);
      if (dataRes?.reconciliation) setReconciliation(dataRes.reconciliation as DailyReconciliation);
      if (dataRes?.orders) setOrders(dataRes.orders as OrderAttribution[]);

      if (invRes?.biddingKeywords) setBiddingKeywords(invRes.biddingKeywords as BiddingKeyword[]);
      if (invRes?.negativeKeywords) setNegativeKeywords(invRes.negativeKeywords as NegativeKeywordItem[]);
      if (invRes?.assets) setAssets(invRes.assets as AdAssetView[]);
      if (invRes?.conversionGoals) setConversionGoals(invRes.conversionGoals as ConversionGoal[]);
      if (invRes?.auctionInsights) setAuctionInsights(invRes.auctionInsights as AuctionInsightItem[]);
      if (invRes?.deviceDayparting) setDeviceDayparting(invRes.deviceDayparting as DeviceDaypartingItem[]);
      if (invRes?.pmaxListings) setPmaxListings(invRes.pmaxListings as PMaxListingGroupItem[]);
      if (invRes?.hourlyDayparting) setHourlyDayparting(invRes.hourlyDayparting as HourlyDaypartingItem[]);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Error de conexión');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { loadClients(); }, [loadClients]);
  useEffect(() => { if (selectedClient) loadClientData(selectedClient.id); }, [selectedClient, loadClientData]);

  return {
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
    setNegativeKeywords,
    assets,
    setAssets,
    conversionGoals,
    auctionInsights,
    deviceDayparting,
    setDeviceDayparting,
    pmaxListings,
    hourlyDayparting,
    setHourlyDayparting,
    isRefreshing,
    errorMessage,
    setErrorMessage
  };
}

