import urllib.request, json

key = 'AQ.Ab8RN6LF-NaWNbfdp4N7kFQ1UNJJzKXt7QNgVyVaoR00zKjuxg'
url = f'https://generativelanguage.googleapis.com/v1beta/models?key={key}'

req = urllib.request.Request(url)
with urllib.request.urlopen(req) as res:
    data = json.loads(res.read().decode('utf-8'))
    for m in data.get('models', []):
        methods = m.get('supportedGenerationMethods', [])
        if 'generateContent' in methods:
            print(m.get('name'))

