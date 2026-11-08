import urllib.request
import json

SUPABASE_URL = "https://eibcyuhcugsxxmpcnxrf.supabase.co"
SUPABASE_KEY = "sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL"

req = urllib.request.Request(
    f"{SUPABASE_URL}/rest/v1/search_terms_audit?client_id=eq.e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a&ad_group_name=not.is.null&limit=3",
    headers={
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}"
    }
)

with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))
    print(json.dumps(data, indent=2))

