import { NextResponse } from 'next/server';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const res = await fetch(`${SUPABASE_URL}/rest/v1/clients?select=*&order=created_at.asc`, {
      headers,
      cache: 'no-store'
    });

    if (!res.ok) {
      throw new Error(`Supabase error: ${res.status}`);
    }

    const data = await res.json();
    return NextResponse.json({
      success: true,
      clients: Array.isArray(data) ? data : []
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al cargar clientes';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
