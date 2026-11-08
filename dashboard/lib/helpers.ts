import { Client } from '@/types';

export const INITIAL_CLIENT: Client = {
  id: 'e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a',
  name: 'Movilines',
  slug: 'movilines',
  google_customer_id: '4884058808',
  login_customer_id: '1460335029',
  cpa_target: 10,
  roas_target: 4,
  platform: 'woocommerce',
  active: true,
  created_at: '2026-11-04T10:43:58.70857+00:00'
};

export function extractRootNegative(searchTerm: string, aiReason?: string | null): string {
  if (!aiReason) return searchTerm;
  const matchAds = aiReason.match(/Palabra a negativizar en Ads:\s*([^\s,.)]+)/i);
  if (matchAds && matchAds[1]) return matchAds[1].trim();
  const matchRaiz = aiReason.match(/sugerida ra[íi]z:\s*["']?([^"')]+)["']?/i);
  if (matchRaiz && matchRaiz[1]) return matchRaiz[1].trim();
  return searchTerm;
}

