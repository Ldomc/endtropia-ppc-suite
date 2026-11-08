import urllib.request, json

key = 'AQ.Ab8RN6LF-NaWNbfdp4N7kFQ1UNJJzKXt7QNgVyVaoR00zKjuxg'
url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key={key}'

prompt = """Eres el Director Senior de Media Buying de Google Ads para Endtropia, y lideras un equipo de subagentes especializados para maximizar las ventas de Movilines.

Perfil del Cliente:
- Nombre: Movilines
- Tipo de Negocio: E-commerce de smartphones nuevos y reacondicionados con tienda online y física.
- CPA Objetivo: 10 €
- ROAS Objetivo: 4x
- Reglas: NO ofrece renting. NO ofrece reparación de pantallas online.

Datos reales de la cuenta a auditar:
1. Campaña 'SEM Movilines.com': Gasto 304,98 €, 110,72 conversiones, CPA 2,75 €. Presupuesto diario: 10 €/día. Cuota de impresiones perdida por presupuesto: 42%.
2. Términos de búsqueda analizados:
   - 'iphone 17 pro max a plazos': 6 conversiones, CPA 0,93 €, Estado en Ads: 'NONE' (no añadida como keyword).
   - 'comprar iphone 17 pro 256gb': 4 conversiones, CPA 0,09 €, Estado en Ads: 'NONE'.
   - 'financiar movil': 80 conversiones, CPA 2,05 €, Estado: 'ADDED' (keyword ganadora activa).
   - 'iphone 14 pro max': 1 conversión, CPA 22,62 €, Quality Score: bajo.
   - 'renting iphone 18 pro max': 0 conversiones, coste 2,31 €.
   - 'neksus telefonía y móviles fotos': 0 conversiones, coste 2,69 €.
3. Catálogo en stock:
   - Samsung Galaxy Z Flip8 (8 unidades a 719 €).
   - Apple iPhone 17 Pro (2 unidades a 1.108 €).

Tus Tareas:
1. Director General: Resumen ejecutivo y recomendación de presupuestos.
2. Subagente 1 (Oportunidades Positivas): Selecciona los términos ganadores no añadidos (ej. 'iphone 17 pro max a plazos', 'comprar iphone 17 pro 256gb') para inyectar como palabras clave positivas en EXACTA [EXACT].
3. Subagente 2 (Fugas y Negativas): Identifica fugas ('renting', 'neksus', 'foto') para bloquear la raíz en FRASE [PHRASE].
4. Subagente 3 (Catálogo): Protege los productos en stock (Samsung Z Flip8, iPhone 17 Pro).
5. Genera el mensaje formateado en Markdown para Telegram.

Devuelve EXCLUSIVAMENTE un JSON válido con esta estructura exacta:
{
  "executive_summary": "resumen ejecutivo",
  "budget_reallocation_advice": "consejo accionable",
  "winner_keywords_to_add": [
    {
      "keyword": "texto",
      "match_type": "EXACT",
      "conversions_achieved": 6,
      "cpa": 0.93,
      "reason": "motivo"
    }
  ],
  "search_terms_evaluations": [
    {
      "search_term": "texto",
      "action": "PROTECT" | "ADD_NEGATIVE" | "ADD_POSITIVE",
      "match_type": "PHRASE" | "EXACT",
      "suggested_keyword": "palabra raíz o término exacto",
      "reason": "motivo"
    }
  ],
  "telegram_message": "mensaje completo en Markdown con emojis para Telegram"
}
"""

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
    print("STATUS: SUCCESS!")
    print("Executive Summary:", parsed.get('executive_summary'))
    print("Winners Count:", len(parsed.get('winner_keywords_to_add', [])))
    for w in parsed.get('winner_keywords_to_add', []):
        print("  -> WINNER:", w['keyword'], "| CPA:", w.get('cpa'), "| Match:", w.get('match_type'))
    print("Evaluations Count:", len(parsed.get('search_terms_evaluations', [])))
    for e in parsed.get('search_terms_evaluations', []):
        print("  -> EVAL:", e['search_term'], "=>", e['action'], "|", e.get('suggested_keyword'))
    print("\n--- TELEGRAM MESSAGE PREVIEW ---")
    print(parsed.get('telegram_message'))
