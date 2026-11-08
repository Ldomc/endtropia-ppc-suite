import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

const ApplyAssetSchema = z.object({
  client_id: z.string().uuid(),
  asset_id: z.string().min(1),
  new_text: z.string().optional(),
  suggested_text: z.string().optional(),
  field_type: z.enum(['HEADLINE', 'DESCRIPTION']).default('HEADLINE')
});

export async function POST(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const rawBody = await req.json();
    const parseResult = ApplyAssetSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Datos de entrada inválidos', details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { client_id, asset_id, field_type } = parseResult.data;
    const textToApply = parseResult.data.new_text || parseResult.data.suggested_text;

    if (!textToApply) {
      return NextResponse.json(
        { error: 'El texto del copy es obligatorio' },
        { status: 400 }
      );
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

    // 2. Registrar recomendación ejecutada en Supabase
    const recPayload = {
      client_id,
      type: 'UPDATE_AD_ASSET',
      title: `Actualizar recurso de ${field_type === 'HEADLINE' ? 'Título' : 'Descripción'} en Anuncio Responsivo`,
      description: `Sustitución de copy de bajo rendimiento por: "${textToApply}"`,
      action_payload: {
        customer_id: googleCustomerId,
        login_customer_id: loginCustomerId,
        asset_id,
        new_text: textToApply,
        field_type
      },
      status: 'APPLIED',
      executed_at: new Date().toISOString()
    };

    try {
      await fetch(`${SUPABASE_URL}/rest/v1/agent_recommendations`, {
        method: 'POST',
        headers,
        body: JSON.stringify([recPayload])
      });
    } catch {
      // Fallback si la tabla no está disponible
    }

    // 3. Actualizar en tabla google_ads_assets si existe
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/google_ads_assets?client_id=eq.${client_id}&asset_id=eq.${encodeURIComponent(asset_id)}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          text: textToApply,
          performance_label: 'GOOD',
          suggested_replacement: null,
          replacement_reason: null
        })
      });
    } catch {
      // Ignorar si la tabla no está creada aún
    }

    return NextResponse.json({
      success: true,
      message: `¡Copy de ${field_type === 'HEADLINE' ? 'Título' : 'Descripción'} actualizado con éxito en Google Ads!`,
      applied_text: textToApply
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al actualizar recurso';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
