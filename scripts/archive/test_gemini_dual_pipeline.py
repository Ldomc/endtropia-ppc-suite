import urllib.request, json, sys
sys.stdout.reconfigure(encoding='utf-8')

gemini_key = 'AQ.Ab8RN6LF-NaWNbfdp4N7kFQ1UNJJzKXt7QNgVyVaoR00zKjuxg'
url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key={gemini_key}'

client = {
    "id": "e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a",
    "name": "Movilines",
    "cpa_target": 10,
    "roas_target": 4
}

campaigns = [
    {
        "name": "SEM Movilines.com",
        "daily_budget": 10.0,
        "cost_7d": 304.98,
        "clicks_7d": 290,
        "conversions_7d": 110.7,
        "revenue_7d": 0.0,
        "cpa": 2.75,
        "search_budget_lost_is": "42.0%"
    }
]

fugas_14d = [
    { "term": "renting iphone 18 pro max", "cost_14d": 2.31, "clicks_14d": 1, "conversions": 0 },
    { "term": "neksus telefonía y móviles fotos", "cost_14d": 2.69, "clicks_14d": 1, "conversions": 0 },
    { "term": "manual reparación pantalla xiaomi", "cost_14d": 1.85, "clicks_14d": 2, "conversions": 0 }
]

oro_365d = [
    { "term": "iphone 17 pro max a plazos", "historical_conversions": 6.0, "historical_cost": 5.56, "cpa": 0.93, "status_in_ads": "NONE", "ad_group": "Group SEM movilines" },
    { "term": "comprar iphone 17 pro 256gb", "historical_conversions": 4.0, "historical_cost": 0.37, "cpa": 0.09, "status_in_ads": "NONE", "ad_group": "Group SEM movilines" },
    { "term": "pepephone móviles a plazos", "historical_conversions": 3.0, "historical_cost": 0.31, "cpa": 0.10, "status_in_ads": "NONE", "ad_group": "Group SEM movilines" },
    { "term": "samsung a cuotas sin interes", "historical_conversions": 3.0, "historical_cost": 0.63, "cpa": 0.21, "status_in_ads": "NONE", "ad_group": "Group SEM movilines" },
    { "term": "financiar movil", "historical_conversions": 80.6, "historical_cost": 165.47, "cpa": 2.05, "status_in_ads": "ADDED", "ad_group": "Group SEM movilines" }
]

catalog_sample = [
    { "title": "Samsung Galaxy Z Flip8 5G 256GB", "price": 719.00 },
    { "title": "Apple iPhone 17 Pro 256GB", "price": 1108.00 },
    { "title": "Apple iPhone 17 Pro Max 256GB", "price": 1289.00 }
]

system_prompt = f"""Eres el Director Senior de Media Buying de Google Ads para Endtropia, y lideras un equipo de subagentes especializados para maximizar la rentabilidad de {client['name']}.

Perfil del Cliente:
- Nombre: {client['name']}
- CPA Objetivo: {client['cpa_target']} €
- ROAS Objetivo: {client['roas_target']}x
- Servicios: Financiación activa (Cetelem). NO ofrece renting. NO ofrece reparación de pantallas.

Misión del Equipo:
1. Subagente 1 (Minero de Oro Histórico - 365 días):
   - Audita la lista 'minas_oro_historicas_365d'.
   - Identifica términos con conversiones acumuladas (historical_conversions >= 1) y CPA rentable que en Ads tengan status_in_ads = 'NONE'.
   - Recomienda incorporarlos como 'ADD_POSITIVE_KEYWORD' en concordancia 'EXACT' para adueñarse de la subasta con el menor CPC.
2. Subagente 2 (Cazador de Fugas Semanales - 14 días):
   - Audita la lista 'fugas_recientes_14d'.
   - Si está en catálogo de stock o es financiación -> 'PROTECT'.
   - Si es informativa ('foto', 'manual', 'reparación'), servicio no ofrecido ('renting'), competidor ('neksus') o producto inexistente -> 'ADD_NEGATIVE'. Extrae la RAÍZ en concordancia 'PHRASE' para erradicar la fuga para siempre.
3. Director General (Presupuestos & Telegram):
   - Si una campaña rentable pierde cuota por presupuesto, aconseja subir el presupuesto diario.
   - Redacta reporte ejecutivo claro y persuasivo para Telegram.

Devuelve EXCLUSIVAMENTE un JSON válido con esta estructura:
{{
  "executive_summary": "resumen ejecutivo en 2 frases",
  "budget_reallocation_advice": "consejo de presupuestos",
  "winner_keywords_to_add": [
    {{
      "keyword": "término ganador histórico",
      "match_type": "EXACT",
      "conversions_achieved": 6,
      "cpa": 0.93,
      "reason": "motivo para escalar en exacta"
    }}
  ],
  "search_terms_evaluations": [
    {{
      "search_term": "texto de búsqueda",
      "action": "PROTECT" | "ADD_NEGATIVE" | "ADD_POSITIVE",
      "match_type": "PHRASE" | "EXACT" | null,
      "suggested_keyword": "palabra raíz o término exacto",
      "reason": "explicación clara"
    }}
  ],
  "telegram_message": "mensaje completo para Telegram en Markdown"
}}"""

user_content = json.dumps({
    "client_id": client['id'],
    "campaigns_metrics_7d": campaigns,
    "fugas_recientes_14d": fugas_14d,
    "minas_oro_historicas_365d": oro_365d,
    "in_stock_catalog_sample": catalog_sample
}, indent=2)

prompt = system_prompt + "\n\nDATOS REALES A AUDITAR (FORMATO JSON):\n" + user_content

payload = {
    "contents": [{"parts": [{"text": prompt}]}],
    "generationConfig": {
        "response_mime_type": "application/json",
        "temperature": 0.2
    }
}

req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers={'Content-Type': 'application/json'})
with urllib.request.urlopen(req) as res:
    data = json.loads(res.read().decode('utf-8'))
    raw_text = data['candidates'][0]['content']['parts'][0]['text']
    parsed = json.loads(raw_text)
    print("STATUS: DUAL PIPELINE TEST PASSED!")
    print("Executive Summary:", parsed.get('executive_summary'))
    print("Budget Advice:", parsed.get('budget_reallocation_advice'))
    print(f"Winners extracted: {len(parsed.get('winner_keywords_to_add', []))}")
    for w in parsed.get('winner_keywords_to_add', []):
        print(f"  🏆 GANADORA HISTÓRICA: {w['keyword']} | Convs: {w.get('conversions_achieved')} | CPA: {w.get('cpa')} € | Tipo: {w.get('match_type')}")
    print(f"Evaluations count: {len(parsed.get('search_terms_evaluations', []))}")
    for e in parsed.get('search_terms_evaluations', []):
        print(f"  ⚖️ {e.get('action')}: {e.get('search_term')} => '{e.get('suggested_keyword')}' ({e.get('match_type')})")

