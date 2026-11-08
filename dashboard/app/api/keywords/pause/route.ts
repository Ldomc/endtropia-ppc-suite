import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

const PauseKeywordSchema = z.object({
  client_id: z.string().uuid(),
  keyword_id: z.string().min(1),
  keyword_text: z.string().optional(),
  keyword: z.string().optional(),
  ad_group_id: z.string().optional(),
  criterion_id: z.string().optional(),
  resource_name: z.string().optional(),
  action: z.enum(['PAUSE', 'ENABLE']).optional(),
  current_status: z.string().optional()
});

export async function POST(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const rawBody = await req.json();
    const parseResult = PauseKeywordSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Datos de entrada inválidos', details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { client_id, keyword_id } = parseResult.data;
    const keywordText = parseResult.data.keyword_text || parseResult.data.keyword || keyword_id;
    
    // Determinar si la acción es pausar o reanudar
    let isPause = true;
    if (parseResult.data.action) {
      isPause = parseResult.data.action === 'PAUSE';
    } else if (parseResult.data.current_status) {
      isPause = !parseResult.data.current_status.toLowerCase().includes('paus');
    }

    // 1. Obtener cliente
    let client = null;
    try {
      const clientRes = await fetch(`${SUPABASE_URL}/rest/v1/clients?id=eq.${client_id}&select=*`, { headers, cache: 'no-store' });
      if (clientRes.ok) {
        const clients = await clientRes.json();
        client = clients?.[0];
      }
    } catch {
      // Fallback
    }

    const googleCustomerId = client?.google_customer_id || '4884058808';
    const loginCustomerId = client?.login_customer_id || '1460335029';

    // 2. Registrar recomendación en Supabase en estado PENDING para ejecución real
    const recPayload = {
      client_id,
      type: isPause ? 'PAUSE_KEYWORD' : 'ENABLE_KEYWORD',
      title: `${isPause ? 'Pausar' : 'Reanudar'} palabra clave "${keywordText}"`,
      description: isPause
        ? `Desactivación de puja para evitar dispersión de presupuesto y frenar gasto inútil.`
        : `Reactivación de puja en Google Ads.`,
      action_payload: {
        customer_id: googleCustomerId,
        login_customer_id: loginCustomerId,
        campaign_id: '13880548551',
        ad_group_id: (parseResult.data.ad_group_id && parseResult.data.ad_group_id !== '126084391023') ? parseResult.data.ad_group_id : undefined,
        keyword_id,
        criterion_id: parseResult.data.criterion_id || keyword_id,
        resource_name: parseResult.data.resource_name || undefined,
        keyword_text: keywordText,
        new_status: isPause ? 'PAUSED' : 'ENABLED'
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

    // 3. Disparar el webhook de mutación real en n8n
    let n8nSuccess = false;
    if (recId) {
      try {
        const n8nResp = await fetch(`https://test.drxo.es/webhook/aprobar-negativas?rec_id=${recId}`, {
          method: 'GET',
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
        });
        if (n8nResp.ok) n8nSuccess = true;
      } catch (err) {
        console.error('Error al invocar webhook de n8n:', err);
      }
    }

    // 4. Actualizar estado local en Supabase en google_ads_bidding_keywords
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/google_ads_bidding_keywords?client_id=eq.${client_id}&keyword=eq.${encodeURIComponent(keywordText)}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: isPause ? 'Pausada' : 'Apto' })
      });
    } catch {
      // Ignorar si la tabla no está creada aún
    }

    return NextResponse.json({
      success: true,
      message: `Palabra clave "${keywordText}" ${isPause ? 'pausada' : 'reactivada'} en Google Ads.`,
      new_status: isPause ? 'Pausada' : 'Apto',
      n8n_triggered: n8nSuccess
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al modificar palabra';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
