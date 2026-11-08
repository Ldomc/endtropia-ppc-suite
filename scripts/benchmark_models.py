import urllib.request, json, time

key = 'AQ.Ab8RN6LF-NaWNbfdp4N7kFQ1UNJJzKXt7QNgVyVaoR00zKjuxg'

candidates = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.7-flash',
    'gemini-3.8-flash',
    'gemini-flash-latest',
    'gemini-flash-lite-latest'
]

for model in candidates:
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}'
    payload = {
        "contents": [{"parts": [{"text": "Di 'OK' en JSON: {\"status\": \"ok\"}"}]}],
        "generationConfig": {"response_mime_type": "application/json"}
    }
    try:
        req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers={'Content-Type': 'application/json'})
        with urllib.request.urlopen(req) as res:
            data = json.loads(res.read().decode('utf-8'))
            print(f"[{model}] -> SUCCESS:", data['candidates'][0]['content']['parts'][0]['text'].strip())
    except Exception as e:
        print(f"[{model}] -> FAILED:", e)
    time.sleep(1)

