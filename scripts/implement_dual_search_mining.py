import json

path = 'google ads agent.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

# 1. Update node 'Ads Search Terms (360 Fugas y Ganadores)' to 'Ads Fugas Semanales (14d)'
fugas_query = "SELECT search_term_view.search_term, search_term_view.status, campaign.id, campaign.name, metrics.cost_micros, metrics.clicks, metrics.conversions, metrics.conversions_value FROM search_term_view WHERE segments.date DURING LAST_14_DAYS AND metrics.cost_micros > 500000 AND metrics.conversions = 0 ORDER BY metrics.cost_micros DESC LIMIT 50"

for node in data['nodes']:
    if node['id'] == '71b2aef9-0656-4d3e-b652-ba258e51ad3b':
        node['name'] = 'Ads Fugas Semanales (14d)'
        node['position'] = [-60, 0]
        node['parameters']['jsonBody'] = f'={{{{ JSON.stringify({{ query: "{fugas_query}" }}) }}}}'
        print("Updated Node 71b2aef9 to 'Ads Fugas Semanales (14d)'")

# 2. Add Node 'Ads Ganadoras Históricas (Oro 365d)'
oro_query = "SELECT search_term_view.search_term, search_term_view.status, campaign.id, campaign.name, ad_group.id, ad_group.name, metrics.cost_micros, metrics.clicks, metrics.conversions, metrics.conversions_value FROM search_term_view WHERE segments.date BETWEEN '2025-11-01' AND '2026-11-05' AND metrics.conversions > 0 ORDER BY metrics.conversions DESC LIMIT 200"

node_oro = {
    "parameters": {
        "method": "POST",
        "url": "=https://googleads.googleapis.com/v26/customers/{{ $('Obtener Clientes Supabase').first().json.google_customer_id }}/googleAds:search",
        "authentication": "predefinedCredentialType",
        "nodeCredentialType": "googleAdsOAuth2Api",
        "sendHeaders": True,
        "headerParameters": {
            "parameters": [
                {
                    "name": "login-customer-id",
                    "value": "={{ $('Obtener Clientes Supabase').first().json.login_customer_id }}"
                }
            ]
        },
        "sendBody": True,
        "specifyBody": "json",
        "jsonBody": f'={{{{ JSON.stringify({{ query: "{oro_query}" }}) }}}}',
        "options": {}
    },
    "type": "n8n-nodes-base.httpRequest",
    "typeVersion": 4.4,
    "position": [60, 0],
    "id": "72c3bfa0-0656-4d3e-b652-ba258e51ad3c",
    "name": "Ads Ganadoras Históricas (Oro 365d)",
    "credentials": {
        "googleAdsOAuth2Api": {
            "id": "QoMM9goRN96u9Kk1",
            "name": "Google Ads direktorio"
        }
    }
}

# Shift Consultar Stock to [200, 0]
for node in data['nodes']:
    if node['name'] == 'Consultar Stock en Vivo (Endtropia)':
        node['position'] = [200, 0]

# Add node_oro if not already present
existing_oro = [n for n in data['nodes'] if n['id'] == '72c3bfa0-0656-4d3e-b652-ba258e51ad3c']
if not existing_oro:
    data['nodes'].append(node_oro)
    print("Added new node 'Ads Ganadoras Históricas (Oro 365d)'")
else:
    existing_oro[0].update(node_oro)
    print("Updated existing node 'Ads Ganadoras Históricas (Oro 365d)'")

# 3. Update connections
# Ads Campañas (7d) -> Ads Fugas Semanales (14d)
# Ads Fugas Semanales (14d) -> Ads Ganadoras Históricas (Oro 365d)
# Ads Ganadoras Históricas (Oro 365d) -> Consultar Stock en Vivo (Endtropia)
# Consultar Stock en Vivo (Endtropia) -> Preparar Contexto PPC (Agente IA)

if 'Ads Search Terms (360 Fugas y Ganadores)' in data['connections']:
    del data['connections']['Ads Search Terms (360 Fugas y Ganadores)']

data['connections']['Ads Campañas (7d)'] = {
    "main": [
        [
            {
                "node": "Ads Fugas Semanales (14d)",
                "type": "main",
                "index": 0
            }
        ]
    ]
}

data['connections']['Ads Fugas Semanales (14d)'] = {
    "main": [
        [
            {
                "node": "Ads Ganadoras Históricas (Oro 365d)",
                "type": "main",
                "index": 0
            }
        ]
    ]
}

data['connections']['Ads Ganadoras Históricas (Oro 365d)'] = {
    "main": [
        [
            {
                "node": "Consultar Stock en Vivo (Endtropia)",
                "type": "main",
                "index": 0
            }
        ]
    ]
}

data['connections']['Consultar Stock en Vivo (Endtropia)'] = {
    "main": [
        [
            {
                "node": "Preparar Contexto PPC (Agente IA)",
                "type": "main",
                "index": 0
            }
        ]
    ]
}

print("Connections successfully rewired!")

# 4. Update 'Preparar Contexto PPC (Agente IA)' jsCode
new_prep_code = """const client = $('Obtener Clientes Supabase').first().json;
const campData = $('Ads Campañas (7d)').first()?.json?.results || [];
const fugasData = $('Ads Fugas Semanales (14d)').first()?.json?.results || [];
const oroData = $('Ads Ganadoras Históricas (Oro 365d)').first()?.json?.results || [];

// Extraer productos en stock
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

// 2. Resumen de Fugas Recientes (Últimos 14 días - 0 ventas con gasto)
const fugasSummary = fugasData.map(r => {
  const m = r.metrics || {};
  const cost = Number(m.costMicros || 0) / 1e6;
  return {
    term: r.searchTermView?.searchTerm || 'desconocido',
    campaign: r.campaign?.name || 'Campaña',
    status_in_ads: r.searchTermView?.status || 'NONE',
    cost_14d: +cost.toFixed(2),
    clicks_14d: Number(m.clicks || 0),
    conversions: 0
  };
});

// 3. Resumen de Minas de Oro Históricas (365 días - Ventas reales demostradas)
const oroSummary = oroData.map(r => {
  const m = r.metrics || {};
  const cost = Number(m.costMicros || 0) / 1e6;
  const conv = Number(m.conversions || 0);
  const convVal = Number(m.conversionsValue || 0);
  return {
    term: r.searchTermView?.searchTerm || 'desconocido',
    campaign: r.campaign?.name || 'Campaña',
    ad_group: r.adGroup?.name || 'Grupo',
    status_in_ads: r.searchTermView?.status || 'NONE',
    historical_cost: +cost.toFixed(2),
    historical_clicks: Number(m.clicks || 0),
    historical_conversions: +conv.toFixed(1),
    historical_revenue: +convVal.toFixed(2),
    cpa: conv > 0 ? +(cost / conv).toFixed(2) : null
  };
});

// 4. Catálogo en Stock
const stockSummary = catalogProducts.slice(0, 100).map(p => ({
  title: p.title || p.name,
  price: p.price || p.sale_price || '',
  category: p.category || ''
}));

const systemPrompt = `Eres el Director Senior de Media Buying de Google Ads para Endtropia, y lideras un equipo de subagentes especializados para maximizar la rentabilidad de ${client.name}.

Perfil del Cliente:
- Nombre: ${client.name}
- Tipo: E-commerce de smartphones con tienda física y online.
- CPA Objetivo: ${client.cpa_target} €
- ROAS Objetivo: ${client.roas_target}x
- Servicios: Financiación activa (Cetelem). NO ofrece renting. NO ofrece reparación de pantallas.

Misión del Equipo:
1. Subagente 1 (Minero de Oro Histórico - 365 días):
   - Audita la lista 'minas_oro_historicas_365d'.
   - Identifica términos con conversiones acumuladas (historical_conversions >= 1) y CPA rentable que en Ads tengan status_in_ads = 'NONE' (ej: 'iphone 17 pro max a plazos', 'comprar iphone 17 pro 256gb').
   - Recomienda incorporarlos como 'ADD_POSITIVE_KEYWORD' en concordancia 'EXACT' para adueñarse de la subasta con el menor CPC.
2. Subagente 2 (Cazador de Fugas Semanales - 14 días):
   - Audita la lista 'fugas_recientes_14d'.
   - Si está en catálogo de stock o es financiación -> 'PROTECT'.
   - Si es informativa ('foto', 'manual'), servicio no ofrecido ('renting'), competidor ('neksus') o producto inexistente -> 'ADD_NEGATIVE'. Extrae la RAÍZ en concordancia 'PHRASE' (ej: 'foto', 'renting', 'neksus') para erradicar la fuga para siempre.
3. Director General (Presupuestos & Telegram):
   - Si una campaña rentable pierde cuota por presupuesto, aconseja subir el presupuesto diario.
   - Redacta reporte ejecutivo claro y persuasivo para Telegram.

Devuelve EXCLUSIVAMENTE un JSON válido con esta estructura:
{
  "executive_summary": "resumen ejecutivo en 2 frases",
  "budget_reallocation_advice": "consejo de presupuestos",
  "winner_keywords_to_add": [
    {
      "keyword": "término ganador histórico",
      "match_type": "EXACT",
      "conversions_achieved": 6,
      "cpa": 0.93,
      "reason": "motivo para escalar en exacta"
    }
  ],
  "search_terms_evaluations": [
    {
      "search_term": "texto de búsqueda",
      "action": "PROTECT" | "ADD_NEGATIVE" | "ADD_POSITIVE",
      "match_type": "PHRASE" | "EXACT" | null,
      "suggested_keyword": "palabra raíz o término exacto",
      "reason": "explicación clara"
    }
  ],
  "telegram_message": "mensaje completo para Telegram en Markdown"
};`;

const userContent = JSON.stringify({
  client_id: client.id,
  campaigns_metrics_7d: campaignsSummary,
  fugas_recientes_14d: fugasSummary,
  minas_oro_historicas_365d: oroSummary,
  in_stock_catalog_sample: stockSummary
}, null, 2);

const gemini_prompt = systemPrompt + "\\n\\nDATOS REALES A AUDITAR (FORMATO JSON):\\n" + userContent;

return [{
  json: {
    client,
    gemini_prompt,
    raw_campaigns: campData,
    raw_fugas: fugasData,
    raw_oro: oroData,
    catalog_products: catalogProducts
  }
}];
"""

for node in data['nodes']:
    if node['id'] == 'c1d2e3f4-0656-4d3e-b652-ba258e51ad40':
        node['parameters']['jsCode'] = new_prep_code
        print("Updated 'Preparar Contexto PPC (Agente IA)' jsCode with dual 14d fugas + 365d goldmine data!")

# 5. Update 'Consolidar Diagnóstico & Supabase' jsCode to handle both sources
new_consolidar_code = """const rawInput = $('Preparar Contexto PPC (Agente IA)').first().json;
const client = rawInput.client;
const campData = rawInput.raw_campaigns || [];
const fugasData = rawInput.raw_fugas || [];
const oroData = rawInput.raw_oro || [];

// 1. Extraer respuesta estructurada de Gemini
let aiResult = {};
try {
  let rawContent = '';
  if ($json.candidates && $json.candidates[0]?.content?.parts?.[0]?.text) {
    rawContent = $json.candidates[0].content.parts[0].text;
  } else if ($json.choices && $json.choices[0]?.message?.content) {
    rawContent = $json.choices[0].message.content;
  } else if (typeof $json === 'string') {
    rawContent = $json;
  }
  aiResult = typeof rawContent === 'string' ? JSON.parse(rawContent) : rawContent;
} catch (e) {
  aiResult = {
    executive_summary: "Error al procesar el diagnóstico con IA.",
    budget_reallocation_advice: "",
    search_terms_evaluations: [],
    winner_keywords_to_add: [],
    telegram_message: "⚠️ Alerta: Error al procesar diagnóstico."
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

// 3. Procesar Evaluaciones de Términos (Fugas y Ganadoras)
const evaluations = aiResult.search_terms_evaluations || [];
const confirmed_wasters = [];
const supabase_audit_rows = [];

const allRawTerms = [...fugasData, ...oroData];

evaluations.forEach(ev => {
  const isNegative = ev.action === 'ADD_NEGATIVE';
  const isPositive = ev.action === 'ADD_POSITIVE';
  const term = ev.search_term;
  
  // Buscar métricas reales del término
  const rawTerm = allRawTerms.find(t => (t.searchTermView?.searchTerm || '').toLowerCase() === term.toLowerCase());
  const m = rawTerm?.metrics || {};
  const cost = rawTerm ? (Number(m.costMicros || 0) / 1e6) : (ev.cost || 0);
  const clicks = rawTerm ? Number(m.clicks || 0) : (ev.clicks || 0);
  const conv = rawTerm ? Number(m.conversions || 0) : (isPositive ? 1 : 0);
  const campName = rawTerm?.campaign?.name || 'Campaña';
  const campId = String(rawTerm?.campaign?.id || '');

  if (isNegative) {
    confirmed_wasters.push({
      search_term: term,
      campaign_id: campId,
      campaign_name: campName,
      cost: +cost.toFixed(2),
      clicks,
      suggested_negative: ev.suggested_keyword || term,
      match_type: ev.match_type || 'PHRASE',
      reason: ev.reason
    });
  }

  supabase_audit_rows.push({
    client_id: client.id,
    search_term: term,
    campaign_name: campName,
    ad_group_name: rawTerm?.adGroup?.name || null,
    cost: +cost.toFixed(2),
    clicks,
    conversions: conv,
    is_flagged_negative: isNegative,
    ai_reason: ev.reason || (isNegative ? 'Fuga detectada por Agente IA' : (isPositive ? 'Mina de oro ganadora histórica detectada por Agente IA' : 'Protegido por Agente IA')),
    status: isNegative ? 'PENDING' : (isPositive ? 'OPPORTUNITY' : 'PROTECTED')
  });
});

// 4. Preparar Recomendación para Negativas
const mainCampaignId = confirmed_wasters[0]?.campaign_id || supabase_campaigns.find(c => c.campaign_name.includes('SEM'))?.campaign_id || supabase_campaigns[0]?.campaign_id || '13880548551';
const wastedMoney = confirmed_wasters.reduce((acc, w) => acc + w.cost, 0);

const recommendationPayload = {
  client_id: client.id,
  type: 'ADD_NEGATIVE_KEYWORD',
  title: `Negativizar ${confirmed_wasters.length} fugas confirmadas por IA`,
  description: `${confirmed_wasters.length} términos con ${wastedMoney.toFixed(2)} € gastados (fugas de 14 días)`,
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
"""

for node in data['nodes']:
    if node['id'] == 'c3d4e5f6-0656-4d3e-b652-ba258e51ad42':
        node['parameters']['jsCode'] = new_consolidar_code
        print("Updated 'Consolidar Diagnóstico & Supabase' to process both fugas & goldmine terms!")

with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("google ads agent.json successfully updated with Dual 14d Fugas + 365d Goldmine Harvester!")

