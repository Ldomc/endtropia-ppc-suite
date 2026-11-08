import urllib.request, json, sys
sys.stdout.reconfigure(encoding='utf-8')

SUPABASE_URL = 'https://eibcyuhcugsxxmpcnxrf.supabase.co'
SUPABASE_KEY = 'sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL'

headers = {
    'apikey': SUPABASE_KEY,
    'Authorization': f'Bearer {SUPABASE_KEY}'
}

req = urllib.request.Request(f'{SUPABASE_URL}/rest/v1/search_terms_audit?order=cost.desc', headers=headers)
with urllib.request.urlopen(req) as res:
    data = json.loads(res.read().decode('utf-8'))
    print(f'Total search terms in DB: {len(data)}')
    for r in data:
        print(f"ID: {r['id']} | Term: {r['search_term']:<32} | Cost: {r['cost']:>5} € | Convs: {r.get('conversions', 0)} | Status: {r['status']}")

