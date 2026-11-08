import urllib.request, json

key = 'AQ.Ab8RN6LF-NaWNbfdp4N7kFQ1UNJJzKXt7QNgVyVaoR00zKjuxg'

for model in ['gemini-2.5-pro', 'gemini-flash-latest', 'gemini-pro-latest', 'gemini-3.5-flash']:
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}'
    payload = {
        "contents": [{"parts": [{"text": "Responde 'OK: ' + el modelo en JSON: {\"status\": \"ok\"}"}]}],
        "generationConfig": {"response_mime_type": "application/json"}
    }
    try:
        req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers={'Content-Type': 'application/json'})
        with urllib.request.urlopen(req) as res:
            data = json.loads(res.read().decode('utf-8'))
            print(f"SUCCESS with {model}:", data['candidates'][0]['content']['parts'][0]['text'].strip())
            break
    except Exception as e:
        print(f"Error with {model}:", e)

