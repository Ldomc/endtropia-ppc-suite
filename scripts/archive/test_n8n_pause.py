import urllib.request
import json

url = "https://test.drxo.es/webhook/aprobar-negativas?rec_id=1a90c6da-2235-4df7-aec7-fe36e58a27ef"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})

try:
    with urllib.request.urlopen(req) as resp:
        print("STATUS:", resp.status)
        print("RESPONSE:", resp.read().decode('utf-8')[:500])
except Exception as e:
    print("ERROR:", e)

