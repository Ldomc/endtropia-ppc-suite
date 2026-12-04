// Endtropia Hub — Marketplaces UI Types

import type { ChannelCatalogEntry } from "@/lib/marketplaces/channelCatalog";
import type { MiraklCsvProfile, MiraklStrikePriceOption } from "@/lib/marketplaces/registry";
import type { StoreMarketplaceConfigPublic, SyncSummary } from "@/lib/marketplaces/mirakl/types";

export interface ConditionOption {
  code: number;
  label: string;
}

export interface MarketplaceChannelSnapshot {
  channelKey: string;
  enabled: boolean;
  moduleEnabled: boolean;
  environment?: "test" | "prod";
  lastSyncAt?: string | null;
  lastSyncStatus?: "idle" | "running" | "success" | "failed";
  lastSyncSummary?: SyncSummary;
  cpcEur?: number;
  useClickTracker?: boolean;
  tariffPlan?: "mkp" | "duo";
  effectiveMarkupPct?: number;
  categoryFilterMode?: "all" | "include" | "exclude";
  selectedCategoriesCount?: number;
  mappedConditionsCount?: number;
  feedFormat?: "XML" | "JSONL";
  backmarketMarketsCount?: number;
}

export interface ChannelRequestRecord {
  channelKey: string;
  channelName: string;
  requestedAt: string;
  note: string;
}

export interface MarketplaceSectionProps {
  storeId: string;
  storeSlug: string;
  storeName: string;
  userEmail: string;
  isSuperAdmin: boolean;
  initialSnapshots: Record<string, MarketplaceChannelSnapshot>;
  insufficientStockOrdersCount?: number;
}

export interface ChannelCardProps {
  channel?: ChannelCatalogEntry;
  config: StoreMarketplaceConfigPublic;
  onChange: (patch: Partial<StoreMarketplaceConfigPublic> & { api_key?: string }) => void;
  pendingApiKey?: string;
  onPendingApiKeyChange?: (value: string) => void;
  hideEnableToggle?: boolean;
  changedFields?: Set<string>;
  disabled?: boolean;
  isOpen?: boolean;
  onToggle?: () => void;
}

export interface ConditionMapperCardProps {
  channelLabel?: string;
  conditionAttribute: string;
  conditionMappings: Record<string, number>;
  detectedConditions: string[];
  officialStates: ConditionOption[];
  onAttributeChange: (attr: string) => void;
  onMappingChange: (conditionName: string, code: number) => void;
  onRemoveMapping: (conditionName: string) => void;
  onAddCustomMapping: (conditionName: string, code: number) => void;
  changedFields?: Set<string>;
  disabled?: boolean;
  isOpen?: boolean;
  onToggle?: () => void;
}

export interface PricingMarginCardProps {
  priceMarkupPct: number;
  priceStrategy: "prefer_sale" | "regular_only" | "dual_strike";
  roundStrategy: "exact" | "95" | "99";
  minStockThreshold: number;
  leadtimeToShip: number;
  defaultLeadtimeToShip?: number;
  requireValidEan: boolean;
  supportsStrikePrice?: boolean;
  supportsFiscalFields?: boolean;
  strikePriceType?: string;
  strikePriceTypeOptions?: MiraklStrikePriceOption[];
  defaultCanonEur?: number;
  canonNewOnly?: boolean;
  defaultVatRate?: string;
  onStrikePriceTypeChange?: (value: string) => void;
  onExtraSettingsChange?: (patch: Record<string, unknown>) => void;
  onChange: (patch: Partial<StoreMarketplaceConfigPublic>) => void;
  changedFields?: Set<string>;
  disabled?: boolean;
  isOpen?: boolean;
  onToggle?: () => void;
}

export interface StoreCategoryItem {
  id: number;
  name: string;
  slug: string;
  parent_id?: number;
  product_count?: number;
}

export interface CategoryFilterCardProps {
  categoryFilterMode: "all" | "include" | "exclude";
  selectedCategories: string[];
  onChange: (patch: { category_filter_mode?: "all" | "include" | "exclude"; selected_categories?: string[] }) => void;
  storeId: string;
  disabled?: boolean;
  isOpen?: boolean;
  onToggle?: () => void;
}

export interface CategoryMarginEntry {
  rate_new: number;
  rate_refurbished?: number;
  canon_eur?: number;
}

export interface CategoryCommissionsCardProps {
  categoryMargins: Record<string, CategoryMarginEntry>;
  defaultMarkupPct: number;
  supportsCanon?: boolean;
  storeId: string;
  onChange: (margins: Record<string, CategoryMarginEntry>) => void;
  disabled?: boolean;
  isOpen?: boolean;
  onToggle?: () => void;
}

export type { MiraklCsvProfile };

export interface SyncStatusCardProps {
  syncStatus: "idle" | "running" | "success" | "failed";
  lastSyncAt: string | null;
  summary: SyncSummary;
  onTriggerSync: () => Promise<void>;
  isSyncing: boolean;
  storeId: string;
  channelKey?: string;
  channelLabel?: string;
}
