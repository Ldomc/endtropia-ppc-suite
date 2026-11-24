// Endtropia Hub — Marketplaces UI Types

import type { StoreMarketplaceConfigPublic, SyncSummary } from "@/lib/marketplaces/mirakl/types";

export interface ConditionOption {
  code: number;
  label: string;
}

export interface MarketplaceSectionProps {
  storeId: string;
  storeSlug: string;
}

export interface ChannelCardProps {
  config: StoreMarketplaceConfigPublic;
  onChange: (patch: Partial<StoreMarketplaceConfigPublic> & { api_key?: string }) => void;
  disabled?: boolean;
  isOpen?: boolean;
  onToggle?: () => void;
}

export interface ConditionMapperCardProps {
  conditionAttribute: string;
  conditionMappings: Record<string, number>;
  detectedConditions: string[];
  officialStates: ConditionOption[];
  onAttributeChange: (attr: string) => void;
  onMappingChange: (conditionName: string, code: number) => void;
  onRemoveMapping: (conditionName: string) => void;
  onAddCustomMapping: (conditionName: string, code: number) => void;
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
  requireValidEan: boolean;
  onChange: (patch: Partial<StoreMarketplaceConfigPublic>) => void;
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

export interface CategoryCommissionsCardProps {
  categoryMargins: Record<string, { rate_new: number; rate_refurbished?: number }>;
  defaultMarkupPct: number;
  storeId: string;
  onChange: (margins: Record<string, { rate_new: number; rate_refurbished?: number }>) => void;
  disabled?: boolean;
  isOpen?: boolean;
  onToggle?: () => void;
}

export interface SyncStatusCardProps {
  syncStatus: "idle" | "running" | "success" | "failed";
  lastSyncAt: string | null;
  summary: SyncSummary;
  onTriggerSync: () => Promise<void>;
  isSyncing: boolean;
  storeId: string;
  channelKey?: string;
}
