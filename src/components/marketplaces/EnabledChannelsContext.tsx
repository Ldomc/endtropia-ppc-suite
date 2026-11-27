"use client";

import { createContext, useContext } from "react";
import type { ChannelCatalogEntry } from "@/lib/marketplaces/channelCatalog";

const EnabledChannelsContext = createContext<ChannelCatalogEntry[] | null>(null);

export const EnabledChannelsProvider = EnabledChannelsContext.Provider;

export function useEnabledChannels(): ChannelCatalogEntry[] | null {
  return useContext(EnabledChannelsContext);
}
