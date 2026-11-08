import urllib.request, json

key = 'AQ.Ab8RN6LF-NaWNbfdp4N7kFQ1UNJJzKXt7QNgVyVaoR00zKjuxg'
url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={key}'

payload = {
    "contents": [
        {
            "parts": [
                {"text": "Eres un director de PPC experto. Responde en JSON estricto con este formato: { \"status\": \"ok\", \"analisis\": \"Gemini 2.5 Flash operativo para Endtropia PPC Suite\" }"}
            ]
        }
    ],
    "generationConfig": {
        "response_mime_type": "application/json"
    }
}

req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers={'Content-Type': 'application/json'})
with urllib.request.urlopen(req) as res:
    data = json.loads(res.read().decode('utf-8'))
    print('HTTP Status:', res.status)
    content = data['candidates'][0]['content']['parts'][0]['text']
    print('Gemini Output:\n', content)

