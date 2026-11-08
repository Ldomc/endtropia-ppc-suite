import { NextResponse } from 'next/server';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get('clientId') || 'e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a';

    // Consultas REST directas y en paralelo sin dependencias externas
    const [terms, rawCampaigns, recData, orders] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/search_terms_audit?client_id=eq.${clientId}&order=cost.desc`, { headers, cache: 'no-store' }).then(r => r.ok ? r.json() : []),
      fetch(`${SUPABASE_URL}/rest/v1/campaign_daily_metrics?client_id=eq.${clientId}&order=metrics_date.desc,cost.desc`, { headers, cache: 'no-store' }).then(r => r.ok ? r.json() : []),
      fetch(`${SUPABASE_URL}/rest/v1/vw_daily_client_reconciliation?client_id=eq.${clientId}&order=date.desc&limit=1`, { headers, cache: 'no-store' }).then(r => r.ok ? r.json() : []),
      fetch(`${SUPABASE_URL}/rest/v1/orders_attribution?client_id=eq.${clientId}&order=created_at.desc&limit=3000`, { headers, cache: 'no-store' }).then(r => r.ok ? r.json() : [])
    ]);

    // Deduplicar campañas: tomar únicamente la métrica del snapshot más reciente por campaign_id
    const latestCampaignsMap = new Map<string, unknown>();
    if (Array.isArray(rawCampaigns)) {
      for (const c of rawCampaigns) {
        const cid = String(c.campaign_id);
        if (!latestCampaignsMap.has(cid)) {
          latestCampaignsMap.set(cid, c);
        }
      }
    }
    const campaigns = Array.from(latestCampaignsMap.values());

    return NextResponse.json({
      success: true,
      terms: Array.isArray(terms) ? terms : [],
      campaigns,
      reconciliation: Array.isArray(recData) && recData.length > 0 ? recData[0] : null,
      orders: Array.isArray(orders) ? orders : []
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error interno al cargar datos';
    console.error('API /api/client-data error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
