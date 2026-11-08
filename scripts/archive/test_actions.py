import urllib.request
import json

def test_endpoints():
    client_id = "e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a"
    
    # 1. Test Pause Keyword
    kw_payload = {
        "client_id": client_id,
        "keyword_id": "kw-8",
        "keyword_text": "mejores moviles calidad precio",
        "action": "PAUSE"
    }
    req1 = urllib.request.Request(
        "http://localhost:3000/api/keywords/pause",
        data=json.dumps(kw_payload).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req1) as resp1:
        res1 = json.loads(resp1.read().decode('utf-8'))
        print("PAUSE KEYWORD RESULT:", json.dumps(res1, indent=2, ensure_ascii=False))

    # 2. Test Apply Asset Copy
    asset_payload = {
        "client_id": client_id,
        "asset_id": "asset-3",
        "new_text": "Móviles a Plazos Sin Entrada | Cetelem",
        "field_type": "HEADLINE"
    }
    req2 = urllib.request.Request(
        "http://localhost:3000/api/assets/apply",
        data=json.dumps(asset_payload).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req2) as resp2:
        res2 = json.loads(resp2.read().decode('utf-8'))
        print("APPLY ASSET RESULT:", json.dumps(res2, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    test_endpoints()

