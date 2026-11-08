import urllib.request, json

key = 'AQ.Ab8RN6LF-NaWNbfdp4N7kFQ1UNJJzKXt7QNgVyVaoR00zKjuxg'
url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key={key}'

prompt = """Eres el Director Senior de Media Buying de Google Ads para Endtropia.
Analiza estos datos de Movilines:
1. Campaña SEM Movilines.com: Gasto 304,98 €, 110,72 conversiones, CPA 2,75 €. CPA Objetivo: 10 €.
2. Término ganador encontrado: 'iphone 17 pro max a plazos' con 6 conversiones y CPA 0,93 € (Estado en Ads: Nada).
3. Término con fuga: 'renting iphone 18 pro max' gasto 2,31 € con 0 conversiones. (Movilines no ofrece renting).
4. Catálogo en stock: Samsung Galaxy Z Flip8 (8 unidades a 719 €).

Genera un JSON con:
- executive_summary
- winner_keywords_to_add (array con keyword, match_type, reason)
- search_terms_evaluations (array con search_term, action: PROTECT | ADD_NEGATIVE | ADD_POSITIVE, suggested_keyword, reason)
- telegram_message (Markdown profesional con emojis)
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
    print("Executive Summary:", parsed.get('executive_summary'))
    print("Winner Keywords:", parsed.get('winner_keywords_to_add'))
    print("Telegram Message Preview:\n", parsed.get('telegram_message')[:400])

