import urllib.request
import json

req = urllib.request.Request("http://localhost:3000/api/google-ads/inventory?clientId=e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a")
with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))
    print("ASSETS COUNT:", len(data.get("assets", [])))
    print("BIDDING KEYWORDS COUNT:", len(data.get("biddingKeywords", [])))
    images = [a for a in data.get("assets", []) if a.get("type") == "IMAGE"]
    print(f"IMAGES FOUND: {len(images)} (Clicks: {sum(a.get('clicks', 0) for a in images)}, Convs: {sum(a.get('conversions', 0) for a in images)})")
    for a in data.get("assets", [])[:5]:
        print(f"[{a['type']}] {a['text']} -> {a.get('clicks', 0)} clics, {a.get('conversions', 0)} convs")

