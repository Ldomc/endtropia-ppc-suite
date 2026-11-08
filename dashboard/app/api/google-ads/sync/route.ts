import { NextResponse } from 'next/server';
import { z } from 'zod';

const SyncSchema = z.object({
  client_id: z.string().uuid()
});

export async function POST(req: Request) {
  try {
    const rawBody = await req.json().catch(() => ({}));
    const parseResult = SyncSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'client_id inválido o requerido', details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { client_id } = parseResult.data;

    // Disparar sincronización en vivo a través del webhook n8n
    const n8nResp = await fetch(`https://test.drxo.es/webhook/sync-inventory?client_id=${client_id}`, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (!n8nResp.ok) {
      const errText = await n8nResp.text().catch(() => 'Error en n8n');
      return NextResponse.json(
        { error: 'Fallo al sincronizar con n8n', details: errText },
        { status: 502 }
      );
    }

    const syncData = await n8nResp.json().catch(() => ({ success: true }));

    return NextResponse.json({
      success: true,
      message: 'Sincronización de inventario con Google Ads completada.',
      data: syncData
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error inesperado';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

