"use client";

// Endtropia Hub — State & API Hook for BackMarket Channel Workspace
// Manages config fetch, draft edits, /ws/tasks polling, save, discard, and sync trigger

import { useCallback, useEffect, useState } from "react";
import type { BackMarketConfigPublic, BackMarketSyncSummary } from "@/lib/marketplaces/backmarket/types";
import type { ConditionOption, MarketplaceChannelSnapshot } from "./types";

export function useBackMarketChannelState(params: {
  storeId: string;
  onSnapshotUpdate: (snapshot: MarketplaceChannelSnapshot) => void;
}) {
  const { storeId, onSnapshotUpdate } = params;
  const [savedConfig, setSavedConfig] = useState<BackMarketConfigPublic | null>(null);
  const [draftConfig, setDraftConfig] = useState<BackMarketConfigPublic | null>(null);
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
      const [cfgRes, condRes] = await Promise.all([
        fetch(`/api/stores/${storeId}/marketplaces/backmarket/config`),
        fetch(`/api/stores/${storeId}/marketplaces/backmarket/conditions`),
      ]);
      if (cfgRes.ok) {
        const loaded = (await cfgRes.json()).config as BackMarketConfigPublic;
        setSavedConfig(loaded);
        setDraftConfig(structuredClone(loaded));
        setPendingApiKey("");
        onSnapshotUpdate({
          channelKey: "backmarket",
          enabled: loaded.enabled,
          moduleEnabled: loaded.module_enabled,
          lastSyncAt: loaded.last_sync_at,
          lastSyncStatus: loaded.last_sync_status,
          lastSyncSummary: loaded.last_sync_summary,
          backmarketMarketsCount: loaded.extra_settings.markets.length,
          mappedConditionsCount: Object.keys(loaded.condition_mappings).length,
        });
      }
      if (condRes.ok) {
        const json = await condRes.json();
        setDetectedConditions(json.detectedConditions ?? []);
        setOfficialStates(json.officialBackMarketStates ?? []);
      }
    } catch {
      setErrorMessage("Error al conectar con el servidor.");
    } finally {
      setIsLoading(false);
    }
  }, [storeId, onSnapshotUpdate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (savedConfig?.last_sync_status !== "running") return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/stores/${storeId}/marketplaces/backmarket/status`);
        if (res.ok) {
          const data = await res.json();
          const apply = (prev: BackMarketConfigPublic | null) =>
            prev ? { ...prev, last_sync_status: data.status, last_sync_summary: data.summary as BackMarketSyncSummary } : prev;
          setSavedConfig(apply);
          setDraftConfig(apply);
          if (data.status !== "running") clearInterval(interval);
        }
      } catch {
        // silent poll
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [savedConfig?.last_sync_status, storeId]);

  const patchDraft = useCallback((patch: Partial<BackMarketConfigPublic>) => {
    setDraftConfig((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const handleSave = useCallback(async () => {
    if (!draftConfig) return;
    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);
    try {
      const payload = pendingApiKey.trim() ? { ...draftConfig, api_key: pendingApiKey.trim() } : draftConfig;
      const res = await fetch(`/api/stores/${storeId}/marketplaces/backmarket/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "No se pudo guardar la configuración.");
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      await fetchData();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setIsSaving(false);
    }
  }, [draftConfig, pendingApiKey, storeId, fetchData]);

  const handleDiscard = useCallback(() => {
    if (savedConfig) setDraftConfig(structuredClone(savedConfig));
    setPendingApiKey("");
    setErrorMessage(null);
  }, [savedConfig]);

  const handleTriggerSync = useCallback(async () => {
    setIsSyncing(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/backmarket/sync`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Falló la publicación en BackMarket.");
      const nowIso = new Date().toISOString();
      const apply = (prev: BackMarketConfigPublic | null) =>
        prev
          ? {
              ...prev,
              last_sync_at: nowIso,
              last_sync_status: "running" as const,
              last_sync_summary: json.summary as BackMarketSyncSummary,
            }
          : prev;
      setSavedConfig(apply);
      setDraftConfig(apply);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error al sincronizar.");
    } finally {
      setIsSyncing(false);
    }
  }, [storeId]);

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
    handleSave,
    handleDiscard,
    handleTriggerSync,
  };
}
