export interface Client {
  id: string;
  name: string;
  slug: string;
  google_customer_id: string;
  login_customer_id: string;
  ads_conversion_id?: string;
  cpa_target: number;
  roas_target: number;
  daily_budget_limit?: number;
  platform: string;
  active: boolean;
  telegram_chat_id?: string;
  created_at: string;
}

export interface SearchTermAudit {
  id: number;
  client_id: string;
  search_term: string;
  campaign_name: string;
  ad_group_name?: string | null;
  cost: number;
  clicks: number;
  conversions: number;
  is_flagged_negative: boolean;
  ai_reason?: string | null;
  status: 'PENDING' | 'PROTECTED' | 'APPROVED' | 'REJECTED' | 'APPLIED' | 'OPPORTUNITY';
  analyzed_at: string;
  // UI helper state
  selected?: boolean;
  match_type?: 'PHRASE' | 'EXACT';
  target_keyword?: string;
}

export type TermSortOption = 'conversions_desc' | 'best_cpa' | 'cost_desc' | 'cost_asc' | 'alpha';

export interface CampaignMetric {
  id: number;
  client_id: string;
  campaign_id: string;
  campaign_name: string;
  metrics_date: string;
  cost: number;
  clicks: number;
  impressions: number;
  conversions_reported: number;
  conversions_value_reported: number;
  ctr: number;
  avg_cpc: number;
}

export interface DailyReconciliation {
  client_id: string;
  client_name: string;
  date: string;
  ads_spend: number;
  real_google_orders: number;
  real_google_revenue: number;
  google_reported_revenue: number;
  real_google_roas: number;
  real_google_cpa: number | null;
  cpa_target: number;
  roas_target: number;
}

export interface OrderAttribution {
  id: number;
  client_id: string;
  order_id: number;
  user_id?: number | null;
  revenue: number;
  moneda: string;
  estado: string;
  first_platform: string;
  first_detail?: string | null;
  last_platform?: string | null;
  last_detail?: string | null;
  landing_page?: string | null;
  device_type?: string | null;
  utm_source?: string | null;
  utm_campaign?: string | null;
  click_id?: string | null;
  click_id_type?: string | null;
  days_to_purchase?: number | null;
  // Campos de Identidad & Antifraude (Sin anonimizar)
  customer_name?: string | null;
  customer_email?: string | null;
  customer_phone?: string | null;
  customer_dni?: string | null;
  customer_address?: string | null;
  customer_postcode?: string | null;
  customer_ip?: string | null;
  // Pasarelas & Métodos de Pago
  payment_method?: string | null;
  payment_method_title?: string | null;
  created_at: string;
}

export interface ChannelExpense {
  id?: string;
  client_id: string;
  channel_slug: string;
  channel_name: string;
  period_month: number;
  period_year: number;
  cost_eur: number;
  invoice_number?: string | null;
  notes?: string | null;
  created_at?: string;
}

export interface AgentRecommendation {
  id: string;
  client_id: string;
  type: string;
  title: string;
  description: string;
  action_payload: {
    customer_id?: string;
    login_customer_id?: string;
    campaign_id?: string;
    terms?: string[];
    operations?: Array<{ text: string; matchType: 'PHRASE' | 'EXACT' }>;
  };
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'APPLIED';
  created_at: string;
  executed_at?: string | null;
}

export interface BiddingKeyword {
  id: string;
  keyword: string;
  matchType: string;
  adGroup: string;
  adGroupId?: string;
  criterionId?: string;
  resourceName?: string;
  status: string;
  qualityScore?: number | null;
  creativeQs?: 'POR_DEBAJO_DEL_PROMEDIO' | 'PROMEDIO' | 'POR_ENCIMA_DEL_PROMEDIO' | string;
  postClickQs?: 'POR_DEBAJO_DEL_PROMEDIO' | 'PROMEDIO' | 'POR_ENCIMA_DEL_PROMEDIO' | string;
  searchPredictedCtr?: 'POR_DEBAJO_DEL_PROMEDIO' | 'PROMEDIO' | 'POR_ENCIMA_DEL_PROMEDIO' | string;
  clicks: number;
  impressions: number;
  ctr: number;
  avgCpc: number;
  conversions: number;
  cost: number;
  cpa: number | null;
  warning?: string | null;
}

export interface NegativeKeywordItem {
  id: string;
  keyword: string;
  matchType: string;
  level: string;
  campaignName: string;
}

export interface AdAssetView {
  id: string;
  type: string;
  text: string;
  performanceLabel: 'LOW' | 'GOOD' | 'BEST' | 'LEARNING';
  campaignName: string;
  clicks?: number;
  impressions?: number;
  cost?: number;
  conversions?: number;
  suggestedReplacement?: string;
  replacementReason?: string;
}

export interface ConversionGoal {
  id: string;
  name: string;
  category: string;
  isPrimary: boolean;
  status: string;
  health: 'OPTIMAL' | 'WARNING';
  observation: string;
}

export interface DeviceDaypartingItem {
  id: string;
  campaignId: string;
  campaignName: string;
  deviceType: 'MOBILE' | 'DESKTOP' | 'TABLET';
  hourOfDay?: number;
  dayOfWeek?: string;
  cost: number;
  clicks: number;
  conversions: number;
  bidModifier: number;
}

export interface AuctionInsightItem {
  id: string;
  campaignId: string;
  campaignName: string;
  competitorDomain: string;
  impressionShare: number;
  overlapRate: number;
  outrankingShare: number;
  topOfPageRate: number;
}

export interface PMaxListingGroupItem {
  id: string;
  campaignId: string;
  campaignName: string;
  assetGroupName: string;
  category: string;
  productsCount: number;
  cost: number;
  clicks: number;
  conversions: number;
  roas: number;
  status: 'ENABLED' | 'PAUSED';
}

export interface HourlyDaypartingItem {
  id: string;
  timeSlot: string;
  hours: string;
  cost: number;
  clicks: number;
  conversions: number;
  cpa: number | null;
  currentBidModifier: number;
  isNightFugue: boolean;
}

