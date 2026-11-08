import json

path = 'google ads agent.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

js_code = """const client = $('Obtener Clientes Supabase').first().json;
const campData = $('Ads Campañas (7d)').first()?.json?.results || [];
const termData = $('Ads Search Terms (360 Fugas y Ganadores)').first()?.json?.results || [];

// Extraer todos los productos en stock del catálogo
const allCatalogItems = $('Consultar Stock en Vivo (Endtropia)').all();
let catalogProducts = [];
for (const it of allCatalogItems) {
  const d = it.json;
  if (Array.isArray(d)) catalogProducts.push(...d);
  else if (d && Array.isArray(d.data)) catalogProducts.push(...d.data);
  else if (d && (d.id || d.title || d.name)) catalogProducts.push(d);
}

// 1. Resumen de Campañas
const campaignsSummary = campData.map(r => {
  const m = r.metrics || {};
  const cost = Number(m.costMicros || 0) / 1e6;
  const clicks = Number(m.clicks || 0);
  const conv = Number(m.conversions || 0);
  const convVal = Number(m.conversionsValue || 0);
  const budgetMicros = r.campaignBudget?.amountMicros || 0;
  const dailyBudget = budgetMicros > 0 ? (Number(budgetMicros) / 1e6) : null;

  return {
    id: String(r.campaign?.id || ''),
    name: r.campaign?.name || 'Campaña',
    daily_budget: dailyBudget ? +dailyBudget.toFixed(2) : 'No definido',
    cost_7d: +cost.toFixed(2),
    clicks_7d: clicks,
    conversions_7d: +conv.toFixed(1),
    revenue_7d: +convVal.toFixed(2),
    cpa: conv > 0 ? +(cost / conv).toFixed(2) : null,
    roas: cost > 0 ? +(convVal / cost).toFixed(2) : 0,
    search_budget_lost_is: m.searchBudgetLostImpressionShare ? +(m.searchBudgetLostImpressionShare * 100).toFixed(1) + '%' : 'N/A'
  };
});

// 2. Resumen de Términos de Búsqueda (Fugas y Ganadores Ocultos)
const termsSummary = termData.map(r => {
  const m = r.metrics || {};
  const cost = Number(m.costMicros || 0) / 1e6;
  const clicks = Number(m.clicks || 0);
  const conv = Number(m.conversions || 0);
  const convVal = Number(m.conversionsValue || 0);
  return {
    term: r.searchTermView?.searchTerm || 'desconocido',
    campaign: r.campaign?.name || 'Campaña',
    status_in_ads: r.searchTermView?.status || 'NONE',
    cost: +cost.toFixed(2),
    clicks,
    conversions: +conv.toFixed(1),
    revenue: +convVal.toFixed(2),
    cpa: conv > 0 ? +(cost / conv).toFixed(2) : null
  };
});

// 3. Catálogo en Stock (muestra relevante de títulos y precios)
const stockSummary = catalogProducts.slice(0, 100).map(p => ({
  title: p.title || p.name,
  price: p.price || p.sale_price || '',
  category: p.category || ''
}));

const systemPrompt = `Eres el Director Senior de Media Buying de Google Ads para la agencia Endtropia, y lideras un equipo de subagentes especializados para maximizar las ventas de ${client.name}.

Perfil del Cliente:
- Nombre: ${client.name}
- Tipo de Negocio: E-commerce de smartphones nuevos y reacondicionados con tienda online y física.
- CPA Objetivo: ${client.cpa_target} €
- ROAS Objetivo: ${client.roas_target}x
- Servicios: Financiación activa a plazos (Cetelem). NO ofrece renting. NO ofrece reparación de pantallas o servicio técnico físico en estas campañas online.

Tus Tareas y Roles Especializados:
1. Director General (Presupuestos & Estrategia):
   - Analiza el rendimiento global de las campañas (Search vs PMax). Si una campaña tiene cuota perdida por presupuesto alta y ROAS rentable, recomienda aumentar su presupuesto diario.
2. Subagente 1: Cazador de Oportunidades y Palabras Clave Ganadoras:
   - Si un término de búsqueda tiene conversiones (conversions >= 1) con CPA rentable y su estado en Google Ads es "NONE" (marcado con "Nada" en Ads, ej: "iphone 17 pro max a plazos", "comprar iphone 17 pro 256gb") -> Recomienda clasificarlo como "ADD_POSITIVE_KEYWORD" en concordancia "EXACT" para que la tienda se adueñe de esa búsqueda al menor coste.
3. Subagente 2: Cazador de Fugas y Palabras Negativas:
   - Si el producto ESTÁ en catálogo de WooCommerce o es intención comercial válida (financiación) -> "PROTECT".
   - Si contiene intenciones informativas sin compra ("foto", "fotos", "manual", "fondos", "opiniones", "reparar"), servicios no ofrecidos ("renting", "alquiler"), competidores ajenos ("neksus") o no existe en catálogo -> "ADD_NEGATIVE". Extrae la PALABRA RAÍZ más eficaz en concordancia "PHRASE" (ej: "foto", "renting", "neksus") para erradicar la fuga para siempre.
4. Redactar el reporte ejecutivo para Telegram con formato profesional, emojis y separación nítida:
   - Resumen Financiero
   - Oportunidades Ganadoras para Añadir como Keywords
   - Fugas Bloqueadas / Negativas Sugeridas
   - Productos Protegidos en Catálogo

Devuelve EXCLUSIVAMENTE un JSON válido con esta estructura exacta:
{
  "executive_summary": "resumen ejecutivo en 2 frases",
  "budget_reallocation_advice": "consejo accionable de presupuestos entre campañas",
  "winner_keywords_to_add": [
    {
      "keyword": "término ganador",
      "match_type": "EXACT",
      "conversions_achieved": 6,
      "cpa": 0.93,
      "reason": "motivo para añadirla como palabra clave positiva"
    }
  ],
  "search_terms_evaluations": [
    {
      "search_term": "texto original de búsqueda",
      "action": "PROTECT" | "ADD_NEGATIVE" | "ADD_POSITIVE",
      "match_type": "PHRASE" | "EXACT" | null,
      "suggested_keyword": "palabra raíz a negativizar o término exacto positivo",
      "reason": "explicación clara del motivo de la decisión"
    }
  ],
  "telegram_message": "texto completo formateado en Markdown para Telegram"
};`;

const userContent = JSON.stringify({
  client_id: client.id,
  campaigns_metrics_7d: campaignsSummary,
  search_terms_audited_30d: termsSummary,
  in_stock_catalog_sample: stockSummary
}, null, 2);

const gemini_prompt = systemPrompt + "\\n\\nDATOS REALES A AUDITAR (FORMATO JSON):\\n" + userContent;

return [{
  json: {
    client,
    gemini_prompt,
    raw_campaigns: campData,
    raw_terms: termData,
    catalog_products: catalogProducts
  }
}];
"""

for n in data['nodes']:
    if n['id'] == 'c1d2e3f4-0656-4d3e-b652-ba258e51ad40':
        n['name'] = 'Preparar Contexto PPC (Agente IA)'
        n['type'] = 'n8n-nodes-base.code'
        n['typeVersion'] = 2
        n['parameters'] = {
            'mode': 'runOnceForAllItems',
            'jsCode': js_code
        }
        print('Node c1d2e3f4 successfully restored to Preparar Contexto PPC (Agente IA)!')

with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
print('google ads agent.json saved.')

