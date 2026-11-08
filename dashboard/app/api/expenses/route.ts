import { NextResponse } from 'next/server';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get('clientId') || 'e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a';

    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/client_channel_expenses?client_id=eq.${clientId}&order=period_year.desc,period_month.desc`,
      { headers, cache: 'no-store' }
    );

    if (!res.ok) {
      // Si la tabla aún no existe o falla, devolver array vacío sin romper la app
      return NextResponse.json({ success: true, expenses: [] });
    }

    const expenses = await res.json();
    return NextResponse.json({ success: true, expenses: Array.isArray(expenses) ? expenses : [] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al cargar gastos';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const body = await req.json();
    const { clientId, channelSlug, channelName, month, year, costEur, invoiceNumber, notes } = body;

    if (!channelSlug || !month || !year || costEur === undefined) {
      return NextResponse.json({ error: 'Faltan parámetros obligatorios' }, { status: 400 });
    }

    const payload = {
      client_id: clientId || 'e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a',
      channel_slug: channelSlug.toLowerCase().trim(),
      channel_name: channelName || channelSlug,
      period_month: Number(month),
      period_year: Number(year),
      cost_eur: Number(costEur),
      invoice_number: invoiceNumber || null,
      notes: notes || null,
      updated_at: new Date().toISOString()
    };

    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/client_channel_expenses?on_conflict=client_id,channel_slug,period_year,period_month`,
      {
        method: 'POST',
        headers: {
          ...headers,
          'Prefer': 'resolution=merge-duplicates'
        },
        body: JSON.stringify(payload)
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ error: errText }, { status: res.status });
    }

    return NextResponse.json({ success: true, message: 'Factura de canal guardada con éxito' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al guardar gasto de canal';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

