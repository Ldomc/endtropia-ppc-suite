import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

const AddPositiveSchema = z.object({
  client_id: z.string().uuid(),
  terms: z.array(
    z.object({
      id: z.number().optional(),
      keyword: z.string().min(1),
      matchType: z.enum(['EXACT', 'PHRASE']).default('EXACT'),
      campaign_id: z.string().optional(),
      ad_group_id: z.string().optional()
    })
  ).min(1, 'Se requiere al menos un término para añadir como palabra clave positiva')
});

export async function POST(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const rawBody = await req.json();
    const parseResult = AddPositiveSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Datos de entrada inválidos', details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { client_id, terms } = parseResult.data;

    // 1. Obtener cliente
    const clientRes = await fetch(`${SUPABASE_URL}/rest/v1/clients?id=eq.${client_id}&select=*`, { headers, cache: 'no-store' });
    const clients = await clientRes.json();
    const client = clients?.[0];

    if (!client) {
      return NextResponse.json({ error: 'Cliente no encontrado' }, { status: 404 });
    }

    // 2. Obtener ID de campaña activa
    const campRes = await fetch(`${SUPABASE_URL}/rest/v1/campaign_daily_metrics?client_id=eq.${client_id}&select=campaign_id&limit=1`, { headers, cache: 'no-store' });
    const campData = await campRes.json();
    const campaignId = campData?.[0]?.campaign_id || '13880548551';

    // 3. Crear recomendación de escalado en Supabase en estado PENDING para n8n
    const actionPayload = {
      customer_id: client.google_customer_id,
      login_customer_id: client.login_customer_id,
      campaign_id: campaignId,
      ad_group_id: '126084391023',
      terms: terms.map(t => t.keyword),
      operations: terms.map(t => ({
        text: t.keyword,
        matchType: t.matchType
      }))
    };

    const recPayload = {
      client_id,
      type: 'ADD_POSITIVE_KEYWORD',
      title: `Escalar ${terms.length} palabras clave ganadoras en Google Ads [${terms[0].matchType}]`,
      description: `Inyección de términos con ventas rentables demostradas: ${terms.map(t => t.keyword).join(', ')}`,
      action_payload: actionPayload,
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
    if (recId) {
      try {
        await fetch(`https://test.drxo.es/webhook/aprobar-negativas?rec_id=${recId}`, {
          method: 'GET',
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
        });
      } catch (err) {
        console.error('Error al invocar webhook n8n para positivas:', err);
      }
    }

    // 5. Actualizar estado en search_terms_audit a 'APPLIED'
    const termIds = terms.map(t => t.id).filter((id): id is number => typeof id === 'number');
    if (termIds.length > 0) {
      await fetch(`${SUPABASE_URL}/rest/v1/search_terms_audit?id=in.(${termIds.join(',')})`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          status: 'APPLIED',
          ai_reason: 'Escalado exitoso: Añadido como palabra clave positiva en Google Ads.'
        })
      });
    }

    return NextResponse.json({
      success: true,
      message: `¡${terms.length} palabras clave enviadas a Google Ads con éxito!`,
      rec_id: recId
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al escalar términos';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
