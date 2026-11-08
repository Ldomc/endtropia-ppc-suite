import urllib.request
import json

payload = {
    "client_id": "e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a",
    "keyword_id": "kw-8",
    "keyword_text": "mejores moviles calidad precio",
    "action": "PAUSE"
}

req = urllib.request.Request(
    "http://localhost:3000/api/keywords/pause",
    data=json.dumps(payload).encode('utf-8'),
    headers={"Content-Type": "application/json"}
)

with urllib.request.urlopen(req) as resp:
    res = json.loads(resp.read().decode('utf-8'))
    print("PAUSE ROUTE RESPONSE:", json.dumps(res, indent=2, ensure_ascii=False))

