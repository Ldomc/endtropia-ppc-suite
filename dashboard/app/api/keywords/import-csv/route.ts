import { NextResponse } from 'next/server';
import { z } from 'zod';
import fs from 'fs';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

const ImportSchema = z.object({
  client_id: z.string().uuid(),
  csv_content: z.string().optional()
});

function cleanNum(val: string | undefined): number {
  if (!val) return 0;
  const clean = val.replace(/\./g, '').replace(',', '.').replace('%', '').trim();
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
}

export async function POST(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const rawBody = await req.json().catch(() => ({}));
    const parseResult = ImportSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Parámetros de importación inválidos', details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { client_id } = parseResult.data;
    let csvText = parseResult.data.csv_content;

    // Si no se envía texto en el body, leer el archivo local por defecto si existe
    if (!csvText) {
      const defaultPath = 'C:\\Users\\LeoDo\\Downloads\\Informe de términos de búsqueda.csv';
      if (fs.existsSync(defaultPath)) {
        csvText = fs.readFileSync(defaultPath, 'utf-8');
      } else {
        return NextResponse.json({ error: 'No se encontró el archivo CSV en Descargas ni en la petición.' }, { status: 400 });
      }
    }

    const lines = csvText.split(/\r?\n/);
    if (lines.length < 4) {
      return NextResponse.json({ error: 'El archivo CSV no contiene suficientes líneas de datos.' }, { status: 400 });
    }

    // Obtener términos existentes para evitar duplicados
    const existingResp = await fetch(`${SUPABASE_URL}/rest/v1/search_terms_audit?client_id=eq.${client_id}&select=id,search_term`, { headers });
    const existingData = existingResp.ok ? await existingResp.json() : [];
    const existingMap = new Map<string, number>();
    existingData.forEach((item: { id: number; search_term: string }) => {
      existingMap.set(item.search_term.trim().toLowerCase(), item.id);
    });

    const rowsToInsert: Array<Record<string, unknown>> = [];
    const seen = new Set<string>();
    let goldMinesCount = 0;
    let wastersCount = 0;

    // Saltar líneas de encabezado de Google Ads
    for (let i = 3; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Parseo básico de CSV con comillas
      const parts = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
      if (parts.length < 12) continue;

      const term = parts[0]?.replace(/^"|"$/g, '').trim();
      if (!term || term.toLowerCase().startsWith('total')) continue;

      const termLower = term.toLowerCase();
      if (seen.has(termLower)) continue;
      seen.add(termLower);

      const statusAds = parts[2]?.replace(/^"|"$/g, '').trim() || '';
      const adGroup = parts[3]?.replace(/^"|"$/g, '').trim() || 'Group SEM movilines';
      const clicks = Math.round(cleanNum(parts[4]));
      const cost = cleanNum(parts[9]);
      const conv = cleanNum(parts[11]);

      if (conv > 0) {
        goldMinesCount++;
        const cpa = conv > 0 ? (cost / conv).toFixed(2) : '0.00';
        const isAdded = statusAds.toLowerCase().includes('añadido');
        if (!existingMap.has(termLower)) {
          rowsToInsert.push({
            client_id,
            search_term: term,
            campaign_name: 'SEM Movilines.com',
            ad_group_name: adGroup,
            cost: +cost.toFixed(2),
            clicks,
            conversions: +conv.toFixed(2),
            is_flagged_negative: false,
            ai_reason: `Mina de oro ganadora histórica (${conv.toFixed(1)} conversiones, CPA: ${cpa} €).`,
            status: isAdded ? 'APPLIED' : 'OPPORTUNITY'
          });
        }
      } else if (cost >= 1.50 && conv === 0) {
        wastersCount++;
        if (!existingMap.has(termLower)) {
          rowsToInsert.push({
            client_id,
            search_term: term,
            campaign_name: 'SEM Movilines.com',
            ad_group_name: adGroup,
            cost: +cost.toFixed(2),
            clicks,
            conversions: 0,
            is_flagged_negative: true,
            ai_reason: `Fuga de presupuesto detectada (${cost.toFixed(2)} € gastados sin compras en WooCommerce).`,
            status: 'PENDING'
          });
        }
      }
    }

    // Insertar en lotes de 50
    let insertedTotal = 0;
    const batchSize = 50;
    for (let i = 0; i < rowsToInsert.length; i += batchSize) {
      const batch = rowsToInsert.slice(i, i + batchSize);
      const postRes = await fetch(`${SUPABASE_URL}/rest/v1/search_terms_audit`, {
        method: 'POST',
        headers,
        body: JSON.stringify(batch)
      });
      if (postRes.ok) insertedTotal += batch.length;
    }

    return NextResponse.json({
      success: true,
      message: `Importación completada: ${goldMinesCount} minas de oro y ${wastersCount} fugas procesadas. ${insertedTotal} nuevos términos añadidos.`,
      gold_mines_count: goldMinesCount,
      wasters_count: wastersCount,
      new_inserted: insertedTotal
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al importar CSV de términos';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

