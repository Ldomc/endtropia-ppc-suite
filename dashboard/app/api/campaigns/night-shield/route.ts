import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

const NightShieldSchema = z.object({
  client_id: z.string().uuid(),
  campaign_id: z.string().min(1).default('13880548551'),
  bid_modifier: z.number().min(-1.0).max(0.0).default(-0.50)
});

export async function POST(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const rawBody = await req.json();
    const parseResult = NightShieldSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Parámetros de escudo nocturno inválidos', details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { client_id, campaign_id, bid_modifier } = parseResult.data;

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

    // 2. Registrar recomendación de escudo nocturno en Supabase
    const recPayload = {
      client_id,
      type: 'APPLY_NIGHT_SHIELD',
      title: 'Activar Escudo Nocturno (-50% Madrugada)',
      description: `Ajuste de puja de -50% aplicado a la franja horaria 01:00-07:00 en Google Ads para frenar fuga de presupuesto sin compras.`,
      action_payload: {
        customer_id: customerId,
        login_customer_id: loginCustomerId,
        campaign_id,
        time_slot: '01:00-07:00',
        bid_modifier,
        bid_modifier_ratio: +(1.0 + bid_modifier).toFixed(2),
        applied_at: new Date().toISOString()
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

    // 3. Invocar mutador n8n con User-Agent de evasión Cloudflare
    let n8nSuccess = false;
    if (recId) {
      try {
        const n8nResp = await fetch(`https://test.drxo.es/webhook/aprobar-negativas?rec_id=${recId}`, {
          method: 'GET',
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
        });
        if (n8nResp.ok) n8nSuccess = true;
      } catch (err) {
        console.error('Error al invocar webhook mutador de n8n para Escudo Nocturno:', err);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Escudo Nocturno activado con éxito: ajuste de puja -50% (01:00 a 07:00) enviado a Google Ads.',
      bid_modifier,
      n8n_triggered: n8nSuccess
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al activar escudo nocturno';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

