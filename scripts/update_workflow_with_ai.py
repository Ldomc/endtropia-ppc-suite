import json

def update_workflow():
    with open('google ads agent.json', 'r', encoding='utf-8') as f:
        flow = json.load(f)

    # 1. Update GAQL query for Campaigns
    camp_query = '={{ JSON.stringify({ query: "SELECT campaign.id, campaign.name, campaign.status, campaign_budget.amount_micros, metrics.cost_micros, metrics.clicks, metrics.impressions, metrics.conversions, metrics.conversions_value, metrics.ctr, metrics.average_cpc, metrics.search_impression_share, metrics.search_budget_lost_impression_share, metrics.search_rank_lost_impression_share FROM campaign WHERE campaign.status = \'ENABLED\' AND segments.date DURING LAST_7_DAYS" }) }}'
    terms_query = '={{ JSON.stringify({ query: "SELECT search_term_view.search_term, search_term_view.status, campaign.id, campaign.name, metrics.cost_micros, metrics.clicks, metrics.conversions, metrics.conversions_value FROM search_term_view WHERE segments.date DURING LAST_7_DAYS AND metrics.cost_micros > 1000000 ORDER BY metrics.cost_micros DESC LIMIT 50" }) }}'

    for n in flow['nodes']:
        if 'Ads Campa' in n['name']:
            n['name'] = 'Ads Campañas (7d)'
            n['parameters']['jsonBody'] = camp_query
        elif 'Search Terms' in n['name']:
            n['name'] = 'Ads Search Terms (Fugas)'
            n['parameters']['jsonBody'] = terms_query

    # 2. Define node code: Preparar Contexto PPC (Agente IA)
    code_prep = """const client = $('Obtener Clientes Supabase').first().json;
const campData = $('Ads Campañas (7d)').first()?.json?.results || [];
const termData = $('Ads Search Terms (Fugas)').first()?.json?.results || [];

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

// 2. Resumen de Términos de Búsqueda
const termsSummary = termData.map(r => {
  const m = r.metrics || {};
  const cost = Number(m.costMicros || 0) / 1e6;
  return {
    term: r.searchTermView?.searchTerm || 'desconocido',
    campaign: r.campaign?.name || 'Campaña',
    cost: +cost.toFixed(2),
    clicks: Number(m.clicks || 0),
    conversions: Number(m.conversions || 0)
  };
});

// 3. Catálogo en Stock (muestra relevante de títulos y precios)
const stockSummary = catalogProducts.slice(0, 100).map(p => ({
  title: p.title || p.name,
  price: p.price || p.sale_price || '',
  category: p.category || ''
}));

const systemPrompt = `Eres el Director Senior de Media Buying de Google Ads para la agencia Endtropia.
Tu objetivo es auditar las campañas con rigor financiero y criterio de rentabilidad, superando la gestión de un media buyer humano.

Perfil del Cliente:
- Nombre: ${client.name}
- Tipo de Negocio: E-commerce de smartphones nuevos y reacondicionados con tienda online y física.
- CPA Objetivo: ${client.cpa_target} €
- ROAS Objetivo: ${client.roas_target}x
- Servicios: Financiación activa de terminales a plazos (Cetelem). NO ofrece renting. NO ofrece reparación de pantallas o servicio técnico físico en estas campañas de venta online.

Tus Tareas:
1. Analizar el rendimiento de las campañas: Compara costes, conversiones y CPA vs el objetivo. Detecta anomalías (ej. una campaña PMax quemando el presupuesto con 0 conversiones mientras Search es rentable). Aconseja reasignación de presupuestos.
2. Auditar los términos de búsqueda frente al catálogo de productos en stock:
   - Si el producto ESTÁ en catálogo (ej. modelos de Samsung Z Flip, iPhone 17) o es una intención de compra válida (financiación a plazos activa) -> Clasifícalo como "PROTECT" (NO negativizar, proteger el negocio).
   - Si es un servicio no ofrecido (ej. "renting"), búsqueda de competidor ajeno (ej. "neksus"), o no existe en catálogo -> Clasifícalo como "ADD_NEGATIVE". Extrae la PALABRA RAÍZ más eficaz en concordancia "PHRASE" (ej. "renting", "neksus") o "EXACT" para el término completo.
3. Redactar el reporte ejecutivo para Telegram: profesional, limpio, con formato Markdown, emojis y separación nítida entre Campañas, Términos Protegidos y Fugas Confirmadas.

Devuelve EXCLUSIVAMENTE un JSON válido con esta estructura exacta:
{
  "executive_summary": "resumen ejecutivo en 2 frases",
  "budget_reallocation_advice": "consejo accionable de presupuestos entre campañas",
  "search_terms_evaluations": [
    {
      "search_term": "texto original de búsqueda",
      "action": "PROTECT" | "ADD_NEGATIVE",
      "match_type": "PHRASE" | "EXACT" | null,
      "suggested_negative": "palabra raíz a negativizar o término completo",
      "reason": "explicación clara del motivo de la decisión"
    }
  ],
  "telegram_message": "texto completo formateado en Markdown para Telegram"
}`;

const userContent = JSON.stringify({
  client_id: client.id,
  campaigns_metrics_7d: campaignsSummary,
  search_terms_audited: termsSummary,
  in_stock_catalog_sample: stockSummary
}, null, 2);

return [{
  json: {
    client,
    openai_payload: {
      model: "gpt-4o",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent }
      ]
    },
    raw_campaigns: campData,
    raw_terms: termData,
    catalog_products: catalogProducts
  }
}];
""";

    # 3. Define node code: Consolidar Diagnóstico & Supabase
    code_consolidation = """const rawInput = $('Preparar Contexto PPC (Agente IA)').first().json;
const client = rawInput.client;
const campData = rawInput.raw_campaigns || [];
const termData = rawInput.raw_terms || [];

// 1. Extraer respuesta estructurada de OpenAI
let aiResult = {};
try {
  const content = $json.choices[0].message.content;
  aiResult = typeof content === 'string' ? JSON.parse(content) : content;
} catch (e) {
  aiResult = {
    executive_summary: "Error al procesar el diagnóstico con OpenAI.",
    budget_reallocation_advice: "",
    search_terms_evaluations: [],
    telegram_message: "⚠️ Alerta: Error al procesar diagnóstico con OpenAI."
  };
}

// 2. Procesar Campañas para Supabase
const today = new Date().toISOString().split('T')[0];
const supabase_campaigns = [];
campData.forEach(r => {
  const m = r.metrics || {};
  const cost = Number(m.costMicros || 0) / 1e6;
  const clicks = Number(m.clicks || 0);
  const impressions = Number(m.impressions || 0);
  const conv = Number(m.conversions || 0);
  const val = Number(m.conversionsValue || 0);
  
  supabase_campaigns.push({
    client_id: client.id,
    campaign_id: String(r.campaign?.id || ''),
    campaign_name: r.campaign?.name || 'Campaña',
    metrics_date: today,
    cost: +cost.toFixed(2),
    clicks,
    impressions,
    conversions_reported: +conv.toFixed(1),
    conversions_value_reported: +val.toFixed(2),
    ctr: impressions > 0 ? +(clicks / impressions).toFixed(4) : 0,
    avg_cpc: clicks > 0 ? +(cost / clicks).toFixed(2) : 0
  });
});

// 3. Procesar Evaluaciones de Términos realizadas por el Agente IA
const evaluations = aiResult.search_terms_evaluations || [];
const confirmed_wasters = [];
const supabase_audit_rows = [];

evaluations.forEach(ev => {
  const isNegative = ev.action === 'ADD_NEGATIVE';
  const term = ev.search_term;
  
  // Buscar métricas reales del término
  const rawTerm = termData.find(t => (t.searchTermView?.searchTerm || '').toLowerCase() === term.toLowerCase());
  const m = rawTerm?.metrics || {};
  const cost = rawTerm ? (Number(m.costMicros || 0) / 1e6) : (ev.cost || 0);
  const clicks = rawTerm ? Number(m.clicks || 0) : (ev.clicks || 0);
  const conv = rawTerm ? Number(m.conversions || 0) : 0;
  const campName = rawTerm?.campaign?.name || 'Campaña';
  const campId = String(rawTerm?.campaign?.id || '');

  if (isNegative) {
    confirmed_wasters.push({
      search_term: term,
      campaign_id: campId,
      campaign_name: campName,
      cost: +cost.toFixed(2),
      clicks,
      suggested_negative: ev.suggested_negative || term,
      match_type: ev.match_type || 'PHRASE',
      reason: ev.reason
    });
  }

  supabase_audit_rows.push({
    client_id: client.id,
    search_term: term,
    campaign_name: campName,
    cost: +cost.toFixed(2),
    clicks,
    conversions: conv,
    is_flagged_negative: isNegative,
    ai_reason: ev.reason || (isNegative ? 'Fuga detectada por Agente IA' : 'Protegido por Agente IA'),
    status: isNegative ? 'PENDING' : 'PROTECTED'
  });
});

// 4. Preparar Recomendación para Supabase (solo si hay fugas a negativizar)
const mainCampaignId = confirmed_wasters[0]?.campaign_id || supabase_campaigns.find(c => c.campaign_name.includes('SEM'))?.campaign_id || supabase_campaigns[0]?.campaign_id || '';
const wastedMoney = confirmed_wasters.reduce((acc, w) => acc + w.cost, 0);

const recommendationPayload = {
  client_id: client.id,
  type: 'ADD_NEGATIVE_KEYWORD',
  title: `Negativizar ${confirmed_wasters.length} fugas confirmadas por IA`,
  description: `${confirmed_wasters.length} términos con ${wastedMoney.toFixed(2)} € gastados (productos protegidos excluidos)`,
  action_payload: {
    customer_id: client.google_customer_id,
    login_customer_id: client.login_customer_id,
    campaign_id: mainCampaignId,
    terms: confirmed_wasters.map(w => w.suggested_negative),
    operations: confirmed_wasters.map(w => ({
      text: w.suggested_negative,
      matchType: w.match_type
    }))
  },
  status: 'PENDING'
};

return [{
  json: {
    client,
    aiResult,
    telegram_message: aiResult.telegram_message || "Reporte generado por Agente IA",
    has_wasters: confirmed_wasters.length > 0,
    confirmed_wasters_count: confirmed_wasters.length,
    supabase_campaigns,
    supabase_wasters: supabase_audit_rows,
    recommendationPayload
  }
}];
""";

    # Find and replace nodes
    # Check if Consolidar Datos & Reporte exists
    flow['nodes'] = [n for n in flow['nodes'] if n['name'] != 'Consolidar Datos & Reporte']

    # Node 1: Preparar Contexto PPC (Agente IA)
    node_prep = {
        "parameters": {
            "mode": "runOnceForAllItems",
            "jsCode": code_prep
        },
        "type": "n8n-nodes-base.code",
        "typeVersion": 2,
        "position": [380, 0],
        "id": "c1d2e3f4-0656-4d3e-b652-ba258e51ad40",
        "name": "Preparar Contexto PPC (Agente IA)"
    }

    # Node 2: Agente IA OpenAI (GPT-4o)
    node_openai = {
        "parameters": {
            "method": "POST",
            "url": "https://api.openai.com/v1/chat/completions",
            "sendHeaders": True,
            "headerParameters": {
                "parameters": [
                    {
                        "name": "Authorization",
                        "value": "=Bearer {{ $env.OPENAI_API_KEY || $('Obtener Clientes Supabase').first().json.openai_api_key || 'sk-proj-TU_API_KEY_AQUI' }}"
                    },
                    {
                        "name": "Content-Type",
                        "value": "application/json"
                    }
                ]
            },
            "sendBody": True,
            "specifyBody": "json",
            "jsonBody": "={{ JSON.stringify($json.openai_payload) }}",
            "options": {
                "timeout": 60000
            }
        },
        "type": "n8n-nodes-base.httpRequest",
        "typeVersion": 4.2,
        "position": [600, 0],
        "id": "c2d3e4f5-0656-4d3e-b652-ba258e51ad41",
        "name": "Agente IA OpenAI (GPT-4o)"
    }

    # Node 3: Consolidar Diagnóstico & Supabase
    node_consolidation = {
        "parameters": {
            "mode": "runOnceForAllItems",
            "jsCode": code_consolidation
        },
        "type": "n8n-nodes-base.code",
        "typeVersion": 2,
        "position": [820, 0],
        "id": "c3d4e5f6-0656-4d3e-b652-ba258e51ad42",
        "name": "Consolidar Diagnóstico & Supabase"
    }

    # Shift downstream nodes positions for neat layout
    for n in flow['nodes']:
        if n['name'] == 'Guardar Métricas Supabase' or 'Guardar M' in n['name']:
            n['position'] = [1040, -100]
        elif n['name'] == 'Guardar Fugas Supabase':
            n['position'] = [1040, 0]
        elif n['name'] == 'Crear Recomendación Supabase' or 'Crear Recomendaci' in n['name']:
            n['position'] = [1260, -100]
        elif n['name'] == 'Enviar a Telegram con Botón' or 'Telegram' in n['name'] and 'Bot' in n['name']:
            n['position'] = [1480, -100]
            # Update Telegram node expression to reference Consolidar Diagnóstico
            body_str = n['parameters'].get('jsonBody', '')
            body_str = body_str.replace("$('Consolidar Datos & Reporte')", "$('Consolidar Diagnóstico & Supabase')")
            n['parameters']['jsonBody'] = body_str

    flow['nodes'].extend([node_prep, node_openai, node_consolidation])

    # Re-link connections
    conns = flow['connections']
    
    # Remove old connections from or to Consolidar Datos & Reporte
    conns.pop('Consolidar Datos & Reporte', None)
    for src in list(conns.keys()):
        for out_type in conns[src]:
            for target_list in conns[src][out_type]:
                for target in target_list:
                    if target['node'] == 'Consolidar Datos & Reporte':
                        target['node'] = 'Preparar Contexto PPC (Agente IA)'

    # Link: Preparar Contexto -> OpenAI -> Consolidar Diagnóstico -> Guardar Métricas
    conns['Preparar Contexto PPC (Agente IA)'] = {
        "main": [
            [
                {
                    "node": "Agente IA OpenAI (GPT-4o)",
                    "type": "main",
                    "index": 0
                }
            ]
        ]
    }

    conns['Agente IA OpenAI (GPT-4o)'] = {
        "main": [
            [
                {
                    "node": "Consolidar Diagnóstico & Supabase",
                    "type": "main",
                    "index": 0
                }
            ]
        ]
    }

    conns['Consolidar Diagnóstico & Supabase'] = {
        "main": [
            [
                {
                    "node": "Guardar Métricas Supabase",
                    "type": "main",
                    "index": 0
                }
            ]
        ]
    }

    # Also update downstream nodes expressions that referenced Consolidar Datos & Reporte
    for n in flow['nodes']:
        if 'Guardar Fugas' in n['name'] or 'Crear Recomendaci' in n['name'] or 'Guardar M' in n['name']:
            body_str = n['parameters'].get('jsonBody', '')
            if 'Consolidar Datos & Reporte' in body_str:
                n['parameters']['jsonBody'] = body_str.replace("Consolidar Datos & Reporte", "Consolidar Diagnóstico & Supabase")

    with open('google ads agent.json', 'w', encoding='utf-8') as f:
        json.dump(flow, f, indent=2, ensure_ascii=False)
    print("Flujo actualizado con exito con OpenAI (GPT-4o)")

if __name__ == '__main__':
    update_workflow()
