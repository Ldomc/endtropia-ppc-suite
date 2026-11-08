import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

const BudgetSchema = z.object({
  client_id: z.string().uuid(),
  campaign_id: z.string().min(1).default('13880548551'),
  campaign_name: z.string().optional(),
  budget_id: z.string().optional(),
  budget_resource_name: z.string().optional(),
  daily_budget_eur: z.number().min(1, 'El presupuesto mínimo diario es de 1 €').max(5000, 'El presupuesto máximo diario es de 5.000 €')
});

export async function POST(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const rawBody = await req.json();
    const parseResult = BudgetSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Parámetros de presupuesto inválidos', details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { client_id, campaign_id, daily_budget_eur } = parseResult.data;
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

    // 2. Registrar recomendación en Supabase (agent_recommendations)
    const recPayload = {
      client_id,
      type: 'UPDATE_CAMPAIGN_BUDGET',
      title: `Ajustar presupuesto a ${daily_budget_eur.toFixed(2)} €/día`,
      description: `Modificación de presupuesto diario para la campaña "${campaignName}" (${campaign_id}).`,
      action_payload: {
        customer_id: customerId,
        login_customer_id: loginCustomerId,
        campaign_id,
        campaign_name: campaignName,
        daily_budget_eur,
        budget_id: parseResult.data.budget_id,
        budget_resource_name: parseResult.data.budget_resource_name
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
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
        });
        if (n8nResp.ok) n8nSuccess = true;
      } catch (err) {
        console.error('Error al invocar webhook mutador de n8n:', err);
      }
    }

    // 4. Actualizar límite en el cliente en Supabase si aplica
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/clients?id=eq.${client_id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ daily_budget_limit: daily_budget_eur })
      });
    } catch {
      // Ignorar
    }

    return NextResponse.json({
      success: true,
      message: `Presupuesto diario actualizado a ${daily_budget_eur.toFixed(2)} €/día en Google Ads.`,
      daily_budget_eur,
      n8n_triggered: n8nSuccess
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al modificar presupuesto diario';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

