import csv
import json
import urllib.request

CSV_PATH = r"c:\Users\LeoDo\Downloads\Informe de términos de búsqueda.csv"
SUPABASE_URL = "https://eibcyuhcugsxxmpcnxrf.supabase.co"
SUPABASE_KEY = "sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL"
CLIENT_ID = "e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a"

headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json"
}

def clean_num(val):
    if not val:
        return 0.0
    val_clean = str(val).replace('.', '').replace(',', '.').replace('%', '').strip()
    try:
        return float(val_clean)
    except:
        return 0.0

def run_import():
    # 1. Fetch existing terms from Supabase to avoid duplicates
    req = urllib.request.Request(f"{SUPABASE_URL}/rest/v1/search_terms_audit?client_id=eq.{CLIENT_ID}&select=id,search_term", headers=headers)
    existing_map = {}
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            for item in data:
                existing_map[item['search_term'].strip().lower()] = item['id']
    except Exception as e:
        print("Error fetching existing:", e)
    
    print(f"Términos ya existentes en Supabase: {len(existing_map)}")

    rows_to_insert = []
    rows_to_update = []
    seen_terms = set()
    
    with open(CSV_PATH, 'r', encoding='utf-8') as f:
        f.readline() # header 1
        f.readline() # header 2
        reader = csv.DictReader(f)
        
        for r in reader:
            term = (r.get('Término de búsqueda') or '').strip()
            if not term or term.lower().startswith('total'):
                continue
            
            term_lower = term.lower()
            if term_lower in seen_terms:
                continue
            seen_terms.add(term_lower)
            
            clicks = int(clean_num(r.get('Clics', 0)))
            cost = clean_num(r.get('Coste', 0))
            conv = clean_num(r.get('Conversiones', 0))
            status_ads = (r.get('Añadido/excluido') or '').strip()
            ad_group = (r.get('Grupo de anuncios') or 'Group SEM movilines').strip()
            
            row_data = None
            # 1. Mina de Oro (Conversiones > 0)
            if conv > 0:
                cpa = (cost / conv) if conv > 0 else 0.0
                cpa_str = f"{cpa:.2f} €" if cpa > 0 else "0.00 €"
                is_added = 'añadido' in status_ads.lower()
                status = 'APPLIED' if is_added else 'OPPORTUNITY'
                reason = f"Mina de oro ganadora histórica ({conv:.1f} conversiones, CPA: {cpa_str})."
                
                row_data = {
                    "client_id": CLIENT_ID,
                    "search_term": term,
                    "campaign_name": "SEM Movilines.com",
                    "ad_group_name": ad_group,
                    "cost": round(cost, 2),
                    "clicks": clicks,
                    "conversions": round(conv, 2),
                    "is_flagged_negative": False,
                    "ai_reason": reason,
                    "status": status
                }
            
            # 2. Fuga Confirmada (Coste >= 1.50 € sin conversiones)
            elif cost >= 1.50 and conv == 0:
                row_data = {
                    "client_id": CLIENT_ID,
                    "search_term": term,
                    "campaign_name": "SEM Movilines.com",
                    "ad_group_name": ad_group,
                    "cost": round(cost, 2),
                    "clicks": clicks,
                    "conversions": 0.0,
                    "is_flagged_negative": True,
                    "ai_reason": f"Fuga de presupuesto detectada ({cost:.2f} € gastados sin compras en WooCommerce).",
                    "status": "PENDING"
                }

            if row_data:
                if term_lower in existing_map:
                    row_data['id'] = existing_map[term_lower]
                    rows_to_update.append(row_data)
                else:
                    rows_to_insert.append(row_data)

    print(f"Nuevos términos a insertar: {len(rows_to_insert)}")
    print(f"Términos existentes a actualizar: {len(rows_to_update)}")

    # Insert new rows in batches
    batch_size = 50
    inserted_count = 0
    for i in range(0, len(rows_to_insert), batch_size):
        batch = rows_to_insert[i:i + batch_size]
        url = f"{SUPABASE_URL}/rest/v1/search_terms_audit"
        req = urllib.request.Request(url, data=json.dumps(batch).encode('utf-8'), headers=headers, method='POST')
        try:
            with urllib.request.urlopen(req) as resp:
                if resp.status in (200, 201):
                    inserted_count += len(batch)
        except urllib.error.HTTPError as e:
            print(f"Error insert batch {i}: {e.code} - {e.read().decode()}")

    # Update existing rows
    updated_count = 0
    for item in rows_to_update:
        row_id = item.pop('id')
        url = f"{SUPABASE_URL}/rest/v1/search_terms_audit?id=eq.{row_id}"
        req = urllib.request.Request(url, data=json.dumps(item).encode('utf-8'), headers=headers, method='PATCH')
        try:
            with urllib.request.urlopen(req) as resp:
                if resp.status in (200, 204):
                    updated_count += 1
        except Exception as e:
            pass

    print(f"¡Sincronización Completada! Insertados: {inserted_count}, Actualizados: {updated_count}")

if __name__ == "__main__":
    run_import()
