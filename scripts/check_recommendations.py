import urllib.request
import json

headers = {
    'apikey': 'sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL',
    'Authorization': 'Bearer sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL',
    'Content-Type': 'application/json'
}

url = 'https://eibcyuhcugsxxmpcnxrf.supabase.co/rest/v1/agent_recommendations?limit=5&order=created_at.desc'
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))
    print(f'Total recomendaciones encontradas: {len(data)}')
    for r in data:
        t = r.get('type')
        title = r.get('title')
        status = r.get('status')
        desc = str(r.get('description'))[:140]
        print(f"[{t}] {title} | Estado: {status}")
        print(f"   Detalle: {desc}...")

