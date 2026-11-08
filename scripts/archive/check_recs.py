import urllib.request
import json

SUPABASE_URL = "https://eibcyuhcugsxxmpcnxrf.supabase.co"
SUPABASE_KEY = "sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL"

req = urllib.request.Request(
    f"{SUPABASE_URL}/rest/v1/agent_recommendations?client_id=eq.e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a&order=created_at.desc&limit=3",
    headers={
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}"
    }
)

with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))
    for row in data:
        print(f"[{row['type']}] {row['title']} -> Status: {row['status']}")

