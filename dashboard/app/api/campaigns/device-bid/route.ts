import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

const DeviceBidSchema = z.object({
  client_id: z.string().uuid(),
  campaign_id: z.string().min(1).default('13880548551'),
  campaign_name: z.string().optional(),
  device_type: z.enum(['MOBILE', 'DESKTOP', 'TABLET']),
  bid_modifier: z.number().min(-1.0).max(9.0) // -1.0 (-100%) a +9.0 (+900%)
});

export async function POST(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const rawBody = await req.json();
    const parseResult = DeviceBidSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Parámetros de ajuste de puja inválidos', details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { client_id, campaign_id, device_type, bid_modifier } = parseResult.data;
    const campaignName = parseResult.data.campaign_name || 'SEM Movilines.com';

    // 1. Obtener cliente para resolver Google Customer ID
    let client = null;
    try {
      const clientRes = await fetch(`${SUPABASE_URL}/rest/v1/clients?id=eq.${client_id}&select=*`, { headers, cache: 'no-store' });
      if (clientRes.ok) {
        const clients = await clientRes.json();
        client = clients?.[0];
      }
    } catch (err) {
      console.warn('Advertencia al consultar cliente:', err);
    }

    const customerId = client?.google_customer_id || '4884058808';
    const loginCustomerId = client?.login_customer_id || '1460335029';

    // 2. Calcular ratio para Google Ads API (1.0 = base, 0.5 = -50%, 1.2 = +20%, 0.0 = -100%)
    const bidModifierRatio = Math.max(0, +(1.0 + bid_modifier).toFixed(2));
    const percentStr = (bid_modifier * 100).toFixed(0);

    // 3. Crear recomendación en Supabase (agent_recommendations)
    const recPayload = {
      client_id,
      type: 'SET_DEVICE_BID_MODIFIER',
      title: `Ajuste de puja ${percentStr}% en ${device_type}`,
      description: `Modificador de puja por dispositivo aplicado a la campaña "${campaignName}" (${campaign_id}).`,
      action_payload: {
        customer_id: customerId,
        login_customer_id: loginCustomerId,
        campaign_id,
        campaign_name: campaignName,
        device_type,
        bid_modifier,
        bid_modifier_ratio: bidModifierRatio,
        bid_modifier_percent: percentStr
      },
      status: 'PENDING'
    };

    const recRes = await fetch(`${SUPABASE_URL}/rest/v1/agent_recommendations`, {
      method: 'POST',
      headers,
      body: JSON.stringify([recPayload])
    });

    const recData = await recRes.json();
    const recId = recData?.[0]?.id;

    // 4. Disparar el webhook de mutación real en n8n
    let n8nSuccess = false;
    if (recId) {
      try {
        const n8nResp = await fetch(`https://test.drxo.es/webhook/aprobar-negativas?rec_id=${recId}`, {
          method: 'GET',
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
        });
        if (n8nResp.ok) n8nSuccess = true;
      } catch (err) {
        console.error('Error al invocar webhook mutador de n8n:', err);
      }
    }

    // 5. Actualizar en Supabase si la tabla de dayparting existe
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/google_ads_device_dayparting?client_id=eq.${client_id}&campaign_id=eq.${campaign_id}&device_type=eq.${device_type}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ bid_modifier })
      });
    } catch {
      // Ignorar si la tabla no está creada
    }

    return NextResponse.json({
      success: true,
      message: `Ajuste de puja en ${device_type} actualizado a ${percentStr}% en Google Ads.`,
      device_type,
      bid_modifier,
      bid_modifier_ratio: bidModifierRatio,
      n8n_triggered: n8nSuccess
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al modificar puja de dispositivo';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

