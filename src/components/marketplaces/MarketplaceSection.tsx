"use client";

// Endtropia Hub — Marketplaces 3-Level UX Coordinator (Hub -> Channel Workspace -> Catalog + Request Modal)
// Preserves store & period query params from AppSidebar while routing cleanly via ?channel=&tab= / ?view=catalog

import { useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import {
  getChannelCatalogEntry,
  isValidChannelTab,
  type ChannelCatalogEntry,
  type ChannelTabId,
} from "@/lib/marketplaces/channelCatalog";
import { MarketplaceHubView } from "./MarketplaceHubView";
import { MarketplaceCatalogView } from "./MarketplaceCatalogView";
import { MiraklChannelWorkspace } from "./MiraklChannelWorkspace";
import { IdealoChannelWorkspace } from "./IdealoChannelWorkspace";
import { KuantoKustaChannelWorkspace } from "./KuantoKustaChannelWorkspace";
import { BackMarketChannelWorkspace } from "./BackMarketChannelWorkspace";
import { CatalogFeedWorkspace } from "./CatalogFeedWorkspace";
import { ChannelRequestDialog } from "./ChannelRequestDialog";
import type {
  ChannelRequestRecord,
  MarketplaceChannelSnapshot,
  MarketplaceSectionProps,
} from "./types";

export function MarketplaceSection({
  storeId,
  storeSlug,
  storeName,
  userEmail,
  isSuperAdmin,
  initialSnapshots,
  insufficientStockOrdersCount = 0,
}: MarketplaceSectionProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [snapshots, setSnapshots] = useState<Record<string, MarketplaceChannelSnapshot>>(initialSnapshots);
  const [requests, setRequests] = usePersistentState<Record<string, ChannelRequestRecord>>(
    `et_mkp_requests_${storeId}`,
    {}
  );
  const [dialogState, setDialogState] = useState<{
    open: boolean;
    channel: ChannelCatalogEntry | null;
  }>({ open: false, channel: null });

  const updateUrl = useCallback(
    (patch: { channel?: string | null; tab?: string | null; view?: string | null }) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v == null) next.delete(k);
        else next.set(k, v);
      }
      const qs = next.toString();
      router.push(qs ? `/marketplaces?${qs}` : "/marketplaces", { scroll: false });
    },
    [router, searchParams]
  );

  const handleSnapshotUpdate = useCallback((snapshot: MarketplaceChannelSnapshot) => {
    setSnapshots((prev) => ({ ...prev, [snapshot.channelKey]: snapshot }));
  }, []);

  const handleOpenChannel = useCallback(
    (channelKey: string) => {
      updateUrl({ channel: channelKey, tab: "resumen", view: null });
    },
    [updateUrl]
  );

  const handleBackToHub = useCallback(() => {
    updateUrl({ channel: null, tab: null, view: null });
  }, [updateUrl]);

  const handleOpenCatalog = useCallback(() => {
    updateUrl({ channel: null, tab: null, view: "catalog" });
  }, [updateUrl]);

  const handleTabChange = useCallback(
    (tab: ChannelTabId) => {
      updateUrl({ tab });
    },
    [updateUrl]
  );

  const handleRequestSubmitted = useCallback(
    (channelKey: string, channelName: string, note: string) => {
      setRequests((prev) => ({
        ...prev,
        [channelKey]: {
          channelKey,
          channelName,
          requestedAt: new Date().toISOString(),
          note,
        },
      }));
    },
    [setRequests]
  );

  const requestedChannelKey = searchParams.get("channel");
  const requestedView = searchParams.get("view");
  const activeChannel =
    requestedChannelKey ? getChannelCatalogEntry(requestedChannelKey) : null;

  const isWorkspace = Boolean(activeChannel && activeChannel.implementedInHub);
  const activeTab: ChannelTabId =
    activeChannel && isValidChannelTab(activeChannel.key, searchParams.get("tab"))
      ? (searchParams.get("tab") as ChannelTabId)
      : "resumen";

  return (
    <>
      {isWorkspace && activeChannel ? (
        activeChannel.key === "idealo" ? (
          <IdealoChannelWorkspace
            storeId={storeId}
            storeSlug={storeSlug}
            channel={activeChannel}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onBackToHub={handleBackToHub}
            onSwitchChannel={handleOpenChannel}
            onSnapshotUpdate={handleSnapshotUpdate}
          />
        ) : activeChannel.key === "kuantokusta" ? (
          <KuantoKustaChannelWorkspace
            storeId={storeId}
            storeSlug={storeSlug}
            channel={activeChannel}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onBackToHub={handleBackToHub}
            onSwitchChannel={handleOpenChannel}
            onSnapshotUpdate={handleSnapshotUpdate}
          />
        ) : activeChannel.key === "backmarket" ? (
          <BackMarketChannelWorkspace
            storeId={storeId}
            channel={activeChannel}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onBackToHub={handleBackToHub}
            onSwitchChannel={handleOpenChannel}
            onSnapshotUpdate={handleSnapshotUpdate}
          />
        ) : activeChannel.family === "catalog_feed" ? (
          <CatalogFeedWorkspace
            key={activeChannel.key}
            storeId={storeId}
            storeSlug={storeSlug}
            channel={activeChannel}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onBackToHub={handleBackToHub}
            onSwitchChannel={handleOpenChannel}
            onSnapshotUpdate={handleSnapshotUpdate}
          />
        ) : (
          <MiraklChannelWorkspace
            key={activeChannel.key}
            storeId={storeId}
            channel={activeChannel}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onBackToHub={handleBackToHub}
            onSwitchChannel={handleOpenChannel}
            onSnapshotUpdate={handleSnapshotUpdate}
          />
        )
      ) : requestedView === "catalog" ? (
        <MarketplaceCatalogView
          snapshots={snapshots}
          requests={requests}
          onBack={handleBackToHub}
          onOpenChannel={handleOpenChannel}
          onRequestChannel={(channel) => setDialogState({ open: true, channel })}
          onSuggestChannel={() => setDialogState({ open: true, channel: null })}
        />
      ) : (
        <MarketplaceHubView
          storeSlug={storeSlug}
          insufficientStockOrdersCount={insufficientStockOrdersCount}
          snapshots={snapshots}
          requests={requests}
          onOpenChannel={handleOpenChannel}
          onOpenCatalog={handleOpenCatalog}
          onRequestChannel={(channel) => setDialogState({ open: true, channel })}
          onSuggestChannel={() => setDialogState({ open: true, channel: null })}
        />
      )}

      <ChannelRequestDialog
        open={dialogState.open}
        channel={dialogState.channel}
        storeName={storeName}
        userEmail={userEmail}
        isSuperAdmin={isSuperAdmin}
        onClose={() => setDialogState((prev) => ({ ...prev, open: false }))}
        onSubmitted={handleRequestSubmitted}
      />
    </>
  );
}
