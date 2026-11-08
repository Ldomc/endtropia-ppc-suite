import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

const ApplyNegativesSchema = z.object({
  client_id: z.string().uuid(),
  terms: z.array(
    z.object({
      id: z.number().optional(),
      term: z.string().min(1),
      matchType: z.enum(['PHRASE', 'EXACT']).default('PHRASE')
    })
  ).min(1, 'Se requiere al menos un término para negativizar')
});

export async function POST(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const rawBody = await req.json();
    const parseResult = ApplyNegativesSchema.safeParse(rawBody);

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

    // 3. Crear recomendación en Supabase
    const actionPayload = {
      customer_id: client.google_customer_id,
      login_customer_id: client.login_customer_id,
      campaign_id: campaignId,
      terms: terms.map(t => t.term),
      operations: terms.map(t => ({
        text: t.term,
        matchType: t.matchType
      }))
    };

    const recPayload = {
      client_id,
      type: 'ADD_NEGATIVE_KEYWORD',
      title: `Negativizar ${terms.length} términos seleccionados desde el Panel`,
      description: `Aplicación manual autorizada desde Endtropia Suite: ${terms.map(t => t.term).join(', ')}`,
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

    // 4. Disparar el webhook de ejecución en n8n si tenemos ID de recomendación
    let webhookTriggered = false;
    if (recId) {
      try {
        const webhookUrl = `https://test.drxo.es/webhook/aprobar-negativas?rec_id=${recId}`;
        const n8nResp = await fetch(webhookUrl, {
          method: 'GET',
          headers: { 'User-Agent': 'EndtropiaDashboard/1.0' }
        });
        if (n8nResp.ok) webhookTriggered = true;
      } catch {
        // Fallback silencioso si el webhook tarda
      }
    }

    // 5. Asegurar persistencia y estado 'APPLIED' en search_terms_audit
    const termIds = terms.map(t => t.id).filter((id): id is number => typeof id === 'number');
    if (termIds.length > 0) {
      await fetch(`${SUPABASE_URL}/rest/v1/search_terms_audit?client_id=eq.${client_id}&id=in.(${termIds.join(',')})`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: 'APPLIED' })
      });
    }

    const auditUpserts = terms.map(t => ({
      client_id,
      search_term: t.term,
      campaign_name: client.name ? `SEM ${client.name}.com` : 'SEM Google Ads',
      cost: 0,
      clicks: 0,
      conversions: 0,
      is_flagged_negative: true,
      ai_reason: `Palabra clave negativa bloqueada [${t.matchType}]`,
      status: 'APPLIED'
    }));

    await fetch(`${SUPABASE_URL}/rest/v1/search_terms_audit?on_conflict=client_id,search_term`, {
      method: 'POST',
      headers: { ...headers, 'Prefer': 'resolution=merge-duplicates' },
      body: JSON.stringify(auditUpserts)
    });

    return NextResponse.json({
      success: true,
      recommendation_id: recId,
      webhook_triggered: webhookTriggered,
      applied_count: terms.length,
      terms: terms.map(t => t.term)
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error interno del servidor';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
