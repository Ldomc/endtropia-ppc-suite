"use client";

// Endtropia Hub — State & API Hook for Mirakl Channel Workspace
// Manages config fetch, draft edits, OF02 status polling, save, discard, and sync trigger

import { useCallback, useEffect, useState } from "react";
import type { StoreMarketplaceConfigPublic, SyncSummary } from "@/lib/marketplaces/mirakl/types";
import type { ConditionOption, MarketplaceChannelSnapshot } from "./types";

interface UseMiraklChannelStateParams {
  storeId: string;
  channelKey: string;
  channelName: string;
  onSnapshotUpdate: (snapshot: MarketplaceChannelSnapshot) => void;
}

export function useMiraklChannelState({
  storeId,
  channelKey,
  channelName,
  onSnapshotUpdate,
}: UseMiraklChannelStateParams) {
  const [savedConfig, setSavedConfig] = useState<StoreMarketplaceConfigPublic | null>(null);
  const [draftConfig, setDraftConfig] = useState<StoreMarketplaceConfigPublic | null>(null);
  const [pendingApiKey, setPendingApiKey] = useState("");
  const [detectedConditions, setDetectedConditions] = useState<string[]>([]);
  const [officialStates, setOfficialStates] = useState<ConditionOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [configRes, condRes] = await Promise.all([
        fetch(`/api/stores/${storeId}/marketplaces/${channelKey}/config`),
        fetch(`/api/stores/${storeId}/marketplaces/${channelKey}/conditions`),
      ]);
      if (configRes.ok) {
        const loaded = (await configRes.json()).config as StoreMarketplaceConfigPublic;
        setSavedConfig(loaded);
        setDraftConfig(structuredClone(loaded));
        setPendingApiKey("");
        onSnapshotUpdate({
          channelKey,
          enabled: loaded.enabled,
          moduleEnabled: loaded.module_enabled ?? false,
          environment: loaded.environment,
          lastSyncAt: loaded.last_sync_at,
          lastSyncStatus: loaded.last_sync_status,
          lastSyncSummary: loaded.last_sync_summary,
        });
      }
      if (condRes.ok) {
        const json = await condRes.json();
        setDetectedConditions(json.detectedConditions ?? []);
        setOfficialStates(json.officialMiraklStates ?? []);
      }
    } catch {
      setErrorMessage("Error al conectar con el servidor.");
    } finally {
      setIsLoading(false);
    }
  }, [storeId, channelKey, onSnapshotUpdate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (savedConfig?.last_sync_status !== "running") return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/stores/${storeId}/marketplaces/${channelKey}/status`);
        if (res.ok) {
          const data = await res.json();
          const apply = (prev: StoreMarketplaceConfigPublic | null) =>
            prev ? { ...prev, last_sync_status: data.status, last_sync_summary: data.summary } : prev;
          setSavedConfig(apply);
          setDraftConfig(apply);
          if (data.status !== "running") clearInterval(interval);
        }
      } catch {
        // silent polling
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [savedConfig?.last_sync_status, storeId, channelKey]);

  const patchDraft = useCallback((patch: Partial<StoreMarketplaceConfigPublic>) => {
    setDraftConfig((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const handleSave = useCallback(async () => {
    if (!draftConfig) return;
    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);
    try {
      const payload = pendingApiKey.trim()
        ? { ...draftConfig, api_key: pendingApiKey.trim() }
        : draftConfig;
      const res = await fetch(`/api/stores/${storeId}/marketplaces/${channelKey}/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "No se pudo guardar la configuración.");
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      await fetchData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setIsSaving(false);
    }
  }, [draftConfig, pendingApiKey, storeId, channelKey, fetchData]);

  const handleDiscard = useCallback(() => {
    if (!savedConfig) return;
    setDraftConfig(structuredClone(savedConfig));
    setPendingApiKey("");
    setErrorMessage(null);
  }, [savedConfig]);

  const handleTriggerSync = useCallback(async () => {
    setIsSyncing(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/${channelKey}/sync`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `Falló la sincronización con ${channelName}.`);
      const nowIso = new Date().toISOString();
      const applyRunning = (prev: StoreMarketplaceConfigPublic | null) =>
        prev
          ? {
              ...prev,
              last_sync_at: nowIso,
              last_sync_status: "running" as const,
              last_sync_summary: json.summary as SyncSummary,
            }
          : prev;
      setSavedConfig(applyRunning);
      setDraftConfig(applyRunning);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error al sincronizar.");
    } finally {
      setIsSyncing(false);
    }
    }, [storeId, channelKey, channelName]);

  const applyDiscoveredMetadata = useCallback(
    (payload: {
      states: ConditionOption[];
      fields: Array<{ code: string; label: string; type: string; required: boolean; entity: string }>;
      recommendedProfile: string;
      discoveredAt: string;
      persistedUrlKey?: "prod_api_url" | "test_api_url";
      persistedUrl?: string | null;
    }) => {
      const mergeExtra = (prev: StoreMarketplaceConfigPublic | null) =>
        prev
          ? {
              ...prev,
              extra_settings: {
                ...(prev.extra_settings || {}),
                ...(payload.persistedUrlKey ? { [payload.persistedUrlKey]: payload.persistedUrl ?? null } : {}),
                discovered_states: payload.states,
                discovered_offer_fields: payload.fields,
                recommended_csv_profile: payload.recommendedProfile,
                discovered_at: payload.discoveredAt,
              },
            }
          : prev;
      setSavedConfig(mergeExtra);
      setDraftConfig(mergeExtra);
      if (payload.states.length > 0) setOfficialStates(payload.states);
    },
    []
  );

  return {
    savedConfig,
    draftConfig,
    pendingApiKey,
    setPendingApiKey,
    detectedConditions,
    officialStates,
    isLoading,
    isSaving,
    isSyncing,
    saveSuccess,
    errorMessage,
    patchDraft,
    applyDiscoveredMetadata,
    handleSave,
    handleDiscard,
    handleTriggerSync,
  };
}
