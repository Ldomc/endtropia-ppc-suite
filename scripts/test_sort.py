import urllib.request
import json
import os

env = {}
with open('dashboard/.env.local', 'r') as f:
    for line in f:
        line = line.strip()
        if line and not line.startswith('#') and '=' in line:
            k, v = line.split('=', 1)
            env[k.strip()] = v.strip().strip('"').strip("'")

key = env.get('SUPABASE_SERVICE_ROLE_KEY')
url = f"{env['NEXT_PUBLIC_SUPABASE_URL']}/rest/v1/search_terms_audit?client_id=eq.e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a&select=search_term,cost,conversions,status"
req = urllib.request.Request(url, headers={
    'apikey': key,
    'Authorization': f'Bearer {key}',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
})

with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))

print('Total terms in Supabase:', len(data))

def get_cpa(t):
    conv = float(t.get('conversions') or 0)
    cost = float(t.get('cost') or 0)
    if conv > 0:
        return (0, cost / conv, -conv)
    return (1, cost)

sorted_cpa = sorted(data, key=get_cpa)
print('\n--- TOP 7 MEJOR CPA (Menos gasto con más conversiones) ---')
for t in sorted_cpa[:7]:
    conv = float(t.get('conversions') or 0)
    cost = float(t.get('cost') or 0)
    cpa = cost / conv if conv > 0 else 0
    print(t['search_term'].ljust(35), 'Cost:', f"{cost:6.2f} €", 'Conv:', f"{conv:4.1f}", 'CPA:', f"{cpa:5.2f} €")

sorted_conv = sorted(data, key=lambda t: (-float(t.get('conversions') or 0), float(t.get('cost') or 0)))
print('\n--- TOP 7 MÁS CONVERSIONES ---')
for t in sorted_conv[:7]:
    conv = float(t.get('conversions') or 0)
    cost = float(t.get('cost') or 0)
    cpa = cost / conv if conv > 0 else 0
    print(t['search_term'].ljust(35), 'Cost:', f"{cost:6.2f} €", 'Conv:', f"{conv:4.1f}", 'CPA:', f"{cpa:5.2f} €")
