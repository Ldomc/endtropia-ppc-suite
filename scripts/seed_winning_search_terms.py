import urllib.request, json

SUPABASE_URL = 'https://eibcyuhcugsxxmpcnxrf.supabase.co'
SUPABASE_KEY = 'sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL'
CLIENT_ID = 'e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a'

headers = {
    'apikey': SUPABASE_KEY,
    'Authorization': f'Bearer {SUPABASE_KEY}',
    'Content-Type': 'application/json',
    'Prefer': 'resolution=merge-duplicates'
}

# Real terms extracted from user's Google Ads screenshot (30-day window)
terms_to_upsert = [
    {
        "client_id": CLIENT_ID,
        "search_term": "iphone 17 pro max a plazos",
        "campaign_name": "SEM Movilines.com",
        "ad_group_name": "Group SEM movilines",
        "cost": 5.56,
        "clicks": 3,
        "conversions": 6.0,
        "is_flagged_negative": False,
        "ai_reason": "MINA DE ORO: 6 conversiones con CPA 0,93 € (objetivo 10 €). No está añadida como keyword en Ads. Escalar en Exacta.",
        "status": "OPPORTUNITY"
    },
    {
        "client_id": CLIENT_ID,
        "search_term": "comprar iphone 17 pro 256gb",
        "campaign_name": "SEM Movilines.com",
        "ad_group_name": "Group SEM movilines",
        "cost": 0.37,
        "clicks": 1,
        "conversions": 4.0,
        "is_flagged_negative": False,
        "ai_reason": "MINA DE ORO: 4 conversiones con CPA 0,09 € (100% conversión). No añadida como keyword. Escalar en Exacta.",
        "status": "OPPORTUNITY"
    },
    {
        "client_id": CLIENT_ID,
        "search_term": "pepephone móviles a plazos",
        "campaign_name": "SEM Movilines.com",
        "ad_group_name": "Group SEM movilines",
        "cost": 0.31,
        "clicks": 1,
        "conversions": 3.0,
        "is_flagged_negative": False,
        "ai_reason": "MINA DE ORO: 3 conversiones con CPA 0,10 €. Tráfico de financiación con alta intención de compra. Escalar en Frase.",
        "status": "OPPORTUNITY"
    },
    {
        "client_id": CLIENT_ID,
        "search_term": "samsung a cuotas sin interes",
        "campaign_name": "SEM Movilines.com",
        "ad_group_name": "Group SEM movilines",
        "cost": 0.63,
        "clicks": 1,
        "conversions": 3.0,
        "is_flagged_negative": False,
        "ai_reason": "MINA DE ORO: 3 conversiones con CPA 0,21 €. Encaja 100% con Cetelem en tienda online. Escalar en Frase.",
        "status": "OPPORTUNITY"
    }
]

req = urllib.request.Request(
    f'{SUPABASE_URL}/rest/v1/search_terms_audit',
    data=json.dumps(terms_to_upsert).encode('utf-8'),
    headers=headers,
    method='POST'
)

with urllib.request.urlopen(req) as res:
    print(f"Upserted winning search terms! HTTP Status: {res.status}")

