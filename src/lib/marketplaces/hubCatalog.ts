import type { ChannelCatalogEntry, ChannelFamily } from "./channelCatalog.ts";

export type ChannelUiFamily = "mirakl" | "feeds_xml_ia" | "apis_propias";

export type HubStatusFilter = "all" | "active" | "available" | "upcoming" | "review";

export interface ChannelUiFamilyOption {
  id: ChannelUiFamily;
  label: string;
}

export const CHANNEL_UI_FAMILIES: readonly ChannelUiFamilyOption[] = [
  { id: "mirakl", label: "Mirakl" },
  { id: "feeds_xml_ia", label: "Feeds XML/IA" },
  { id: "apis_propias", label: "APIs Propias" },
] as const;

export interface ChannelSnapshotLike {
  moduleEnabled?: boolean;
  enabled?: boolean;
}

export interface ChannelRequestLike {
  channelKey: string;
}

export interface HubChannelFilters {
  query?: string;
  uiFamily?: "all" | ChannelUiFamily;
  status?: HubStatusFilter;
}

export interface HubChannelCounts {
  total: number;
  contracted: number;
  expand: number;
  available: number;
  upcoming: number;
  review: number;
}

export interface PartitionedHubChannels {
  myChannels: ChannelCatalogEntry[];
  expandChannels: ChannelCatalogEntry[];
  counts: HubChannelCounts;
}

export function getChannelUiFamily(family: ChannelFamily): ChannelUiFamily {
  if (family === "mirakl") return "mirakl";
  if (family === "marketplace_api") return "apis_propias";
  return "feeds_xml_ia";
}

export function getChannelUiFamilyLabel(family: ChannelFamily): string {
  const uiFamily = getChannelUiFamily(family);
  return CHANNEL_UI_FAMILIES.find((item) => item.id === uiFamily)?.label ?? "Feeds XML/IA";
}

export function isChannelContracted(
  entry: ChannelCatalogEntry,
  snapshots: Readonly<Record<string, ChannelSnapshotLike | undefined>>
): boolean {
  return entry.implementedInHub && Boolean(snapshots[entry.key]?.moduleEnabled);
}

export function partitionAndFilterChannels(
  catalog: readonly ChannelCatalogEntry[],
  snapshots: Readonly<Record<string, ChannelSnapshotLike | undefined>>,
  requests: Readonly<Record<string, ChannelRequestLike | undefined>> = {},
  filters: HubChannelFilters = {}
): PartitionedHubChannels {
  const q = filters.query?.trim().toLowerCase() ?? "";
  const uiFamily = filters.uiFamily ?? "all";
  const status = filters.status ?? "all";

  const counts: HubChannelCounts = {
    total: catalog.length,
    contracted: 0,
    expand: 0,
    available: 0,
    upcoming: 0,
    review: 0,
  };

  const myChannels: ChannelCatalogEntry[] = [];
  const readyExpand: ChannelCatalogEntry[] = [];
  const upcomingExpand: ChannelCatalogEntry[] = [];

  for (const ch of catalog) {
    const contracted = isChannelContracted(ch, snapshots);
    const hasRequest = Boolean(requests[ch.key]);

    if (contracted) {
      counts.contracted += 1;
    } else {
      counts.expand += 1;
      if (hasRequest) counts.review += 1;
      else if (ch.implementedInHub) counts.available += 1;
      else counts.upcoming += 1;
    }

    if (uiFamily !== "all" && getChannelUiFamily(ch.family) !== uiFamily) continue;
    if (status === "active" && !contracted) continue;
    if (status === "available" && (contracted || !ch.implementedInHub || hasRequest)) continue;
    if (status === "upcoming" && (contracted || ch.implementedInHub || hasRequest)) continue;
    if (status === "review" && (contracted || !hasRequest)) continue;

    if (q) {
      const uiLabel = getChannelUiFamilyLabel(ch.family).toLowerCase();
      const hit =
        ch.name.toLowerCase().includes(q) ||
        ch.key.toLowerCase().includes(q) ||
        ch.familyLabel.toLowerCase().includes(q) ||
        uiLabel.includes(q) ||
        ch.benefit.toLowerCase().includes(q);
      if (!hit) continue;
    }

    if (contracted) myChannels.push(ch);
    else if (ch.implementedInHub) readyExpand.push(ch);
    else upcomingExpand.push(ch);
  }

  return {
    myChannels,
    expandChannels: [...readyExpand, ...upcomingExpand],
    counts,
  };
}
