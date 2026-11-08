import urllib.request
import json

headers = {
    'apikey': 'sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL',
    'Authorization': 'Bearer sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL',
    'Content-Type': 'application/json'
}

url = 'https://eibcyuhcugsxxmpcnxrf.supabase.co/rest/v1/search_terms_audit?client_id=eq.e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a&is_flagged_negative=eq.true&select=search_term,cost'
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))

competitors = ['mediamarkt', 'madiamar', 'corte ingles', 'cash', 'power planet', 'kimovil', 'chollomoviles', 'rossellimac', 'macnificos', 'grover', 'game', 'irenovo', 'apple store', 'apple manresa', 'tienda apple']
telcos = ['vodafone', 'lowi', 'lebara', 'mas movil', 'másmóvil', 'portabilidad', 'compañia', 'compañía', 'hola movil', 'happy mobile']
generics = ['cámara', 'tienda electrónica', 'telefonía móvil', 'dispositivo móvil', 'teléfono del móvil', 'whatsapp y llamadas', 'fecha de lanzamiento', 'xiaomi 18', 'ipone18']
core = ['a plazos', 'financi', 'sin pago inicial', 'sin nómina', 'sin nomina']

print('--- CORE BUSINESS (Falsos positivos de fuga) ---')
for t in data:
    term = t['search_term'].lower()
    if any(cr in term for cr in core) and not any(c in term for c in competitors) and not any(tel in term for tel in telcos):
        print(f"  • {t['search_term']} ({t['cost']} EUR)")

