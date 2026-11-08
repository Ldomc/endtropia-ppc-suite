import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabaseConfig } from '@/lib/server-supabase';

const AuditRequestSchema = z.object({
  client_id: z.string().uuid()
});

const COMPETITOR_ROOTS: Record<string, string> = {
  'mediamarkt': 'mediamarkt',
  'madiamar': 'mediamarkt',
  'media markt': 'mediamarkt',
  'corte ingles': 'el corte ingles',
  'corte inglés': 'el corte ingles',
  'cash converter': 'cash converters',
  'cash movil': 'cash movil',
  'power planet': 'powerplanet',
  'kimovil': 'kimovil',
  'chollomoviles': 'chollomoviles',
  'rossellimac': 'rossellimac',
  'macnificos': 'macnificos',
  'grover': 'grover',
  'game movil': 'game',
  'game moviles': 'game',
  'irenovo': 'irenovo',
  'apple store': 'apple store',
  'apple manresa': 'apple store',
  'iwaki': 'iwaki'
};

const TELCO_ROOTS: Record<string, string> = {
  'vodafone': 'vodafone',
  'lowi': 'lowi',
  'lebara': 'lebara',
  'mas movil': 'masmovil',
  'másmóvil': 'masmovil',
  'más móvil': 'masmovil',
  'portabilidad': 'portabilidad',
  'compañia': 'compañias de moviles',
  'compañía': 'compañias de moviles',
  'hola movil': 'hola movil',
  'happy mobile': 'happy mobile'
};

const GENERIC_ROOTS: Record<string, string> = {
  'cámara': 'cámara',
  'tienda electrónica': 'tienda electrónica',
  'telefonía móvil': 'telefonía móvil',
  'dispositivo móvil': 'dispositivo móvil',
  'teléfono del móvil': 'telefonía móvil',
  'whatsapp y llamadas': 'whatsapp y llamadas',
  'fecha de lanzamiento': 'fecha de lanzamiento',
  'xiaomi 18': 'xiaomi 18',
  'ipone18': 'iphone 18'
};

const CORE_KEYWORDS = ['a plazos', 'financi', 'sin pago inicial', 'sin nómina', 'sin nomina', 'sin intereses', 'parcelado'];

export async function POST(req: Request) {
  try {
    const { url: SUPABASE_URL, headers } = getServerSupabaseConfig();
    const body = await req.json();
    const parsed = AuditRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Parámetros inválidos', details: parsed.error.format() }, { status: 400 });
    }

    const { client_id } = parsed.data;

    // 1. Fetch all search terms for client
    const getRes = await fetch(`${SUPABASE_URL}/rest/v1/search_terms_audit?client_id=eq.${client_id}&select=id,search_term,cost,conversions,is_flagged_negative,status`, {
      headers
    });
    if (!getRes.ok) {
      return NextResponse.json({ error: 'Error al consultar términos en Supabase' }, { status: 500 });
    }

    const terms: Array<{ id: number; search_term: string; cost: number; conversions: number; is_flagged_negative: boolean; status: string }> = await getRes.json();

    let protectedCount = 0;
    let toxicCount = 0;
    const updates: Array<{ id: number; patch: Record<string, unknown> }> = [];

    for (const t of terms) {
      const termLower = t.search_term.toLowerCase();

      // Don't modify already converted winners
      if (t.conversions > 0 || t.status === 'OPPORTUNITY') {
        continue;
      }

      // 1. Check Competitors
      const matchedComp = Object.entries(COMPETITOR_ROOTS).find(([k]) => termLower.includes(k));
      if (matchedComp) {
        toxicCount++;
        updates.push({
          id: t.id,
          patch: {
            is_flagged_negative: true,
            status: 'PENDING',
            ai_reason: `🚨 Fuga Tóxica Confirmada por Agente IA: Búsqueda de competidor ajeno. Bloquear raíz "${matchedComp[1]}" en Frase.`
          }
        });
        continue;
      }

      // 2. Check Telcos
      const matchedTel = Object.entries(TELCO_ROOTS).find(([k]) => termLower.includes(k));
      if (matchedTel) {
        toxicCount++;
        updates.push({
          id: t.id,
          patch: {
            is_flagged_negative: true,
            status: 'PENDING',
            ai_reason: `🚨 Fuga Tóxica Confirmada por Agente IA: Operadora / Portabilidad SIM. Bloquear raíz "${matchedTel[1]}" en Frase.`
          }
        });
        continue;
      }

      // 3. Check Generics / Junk
      const matchedGen = Object.entries(GENERIC_ROOTS).find(([k]) => termLower.includes(k));
      if (matchedGen) {
        toxicCount++;
        updates.push({
          id: t.id,
          patch: {
            is_flagged_negative: true,
            status: 'PENDING',
            ai_reason: `🚨 Fuga Tóxica Confirmada por Agente IA: Término no transaccional / informativo. Bloquear "${matchedGen[1]}".`
          }
        });
        continue;
      }

      // 4. Core Business Protection
      const isCore = CORE_KEYWORDS.some(k => termLower.includes(k));
      if (isCore) {
        protectedCount++;
        updates.push({
          id: t.id,
          patch: {
            is_flagged_negative: false,
            status: 'PROTECTED',
            ai_reason: '🛡️ Protegido por Agente IA: Búsqueda clave de Core Business (Financiación / Compra a plazos). Blindado contra bloqueos accidentales.'
          }
        });
        continue;
      }
    }

    // Apply updates to Supabase
    for (const u of updates) {
      await fetch(`${SUPABASE_URL}/rest/v1/search_terms_audit?id=eq.${u.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(u.patch)
      });
    }

    return NextResponse.json({
      success: true,
      total_evaluated: terms.length,
      protected_count: protectedCount,
      toxic_count: toxicCount,
      message: `Auditoría del Agente IA completada: ${protectedCount} términos de Core Business protegidos y ${toxicCount} fugas tóxicas confirmadas.`
    });
  } catch (error) {
    return NextResponse.json({ error: 'Error interno en la auditoría del agente IA', details: String(error) }, { status: 500 });
  }
}

