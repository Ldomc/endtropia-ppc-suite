import urllib.request
import json
import time
import sys
from datetime import datetime, timezone, timedelta

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

CLIENT_ID = 'e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a'
FEED_SECRET = 'Rf3vi6iIpMxC2OQCdLrujxbRAYpixS'
SUPABASE_URL = 'https://eibcyuhcugsxxmpcnxrf.supabase.co/rest/v1/orders_attribution?on_conflict=client_id,order_id'
SUPABASE_KEY = 'sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL'

HEADERS_MOVILINES = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 EndtropiaBackfill/1.0'
}

HEADERS_SUPABASE = {
    'apikey': SUPABASE_KEY,
    'Authorization': f'Bearer {SUPABASE_KEY}',
    'Content-Type': 'application/json',
    'Prefer': 'resolution=merge-duplicates'
}

def run_backfill(days=90):
    cutoff_dt = datetime.now(timezone.utc) - timedelta(days=days)
    created_after_str = cutoff_dt.strftime('%Y-%m-%d')
    print(f"🚀 Iniciando Backfill de Pedidos para Movilines ({CLIENT_ID})")
    print(f"📅 Fecha límite: {created_after_str} (últimos {days} días)")
    
    page = 1
    total_processed = 0
    total_upserted = 0
    max_pages = 50

    while page <= max_pages:
        page_url = f"https://movilines.com/wp-json/endtropia/v1/orders-feed?limit=100&page={page}&created_after={created_after_str}&secret={FEED_SECRET}"
        print(f"\n📥 Solicitando Página {page}...")
        
        try:
            req = urllib.request.Request(page_url, headers=HEADERS_MOVILINES)
            with urllib.request.urlopen(req, timeout=30) as resp:
                orders = json.loads(resp.read().decode('utf-8'))
        except Exception as e:
            print(f"❌ Error al consultar endpoint en página {page}: {e}")
            break

        if not orders or not isinstance(orders, list) or len(orders) == 0:
            print(f"🏁 Fin de páginas en página {page}. Todos los pedidos han sido recuperados.")
            break

        print(f"✅ Recibidos {len(orders)} pedidos en página {page}.")
        
        batch = []
        for o in orders:
            order_id = o.get('order_id')
            if not order_id:
                continue

            revenue = float(o.get('revenue') or 0.0)
            status = str(o.get('status') or 'unknown').lower()
            date_str = o.get('date_created')
            
            # Map attribution
            first_platform = o.get('first_platform') or 'Directo / Desconocido'
            first_detail = o.get('first_detail') or ''
            last_platform = o.get('last_platform') or ''
            click_id = o.get('click_id') or ''
            click_id_type = o.get('click_id_type') or ''
            
            row = {
                'client_id': CLIENT_ID,
                'order_id': int(order_id),
                'user_id': int(o.get('customer_id')) if o.get('customer_id') else None,
                'revenue': round(revenue, 2),
                'moneda': o.get('currency') or 'EUR',
                'estado': status,
                'first_platform': first_platform,
                'first_detail': first_detail,
                'last_platform': last_platform,
                'landing_page': o.get('landing_page') or '/',
                'device_type': o.get('device_type') or 'unknown',
                'utm_source': o.get('utm_source') or '',
                'utm_campaign': o.get('utm_campaign') or '',
                'click_id': click_id,
                'click_id_type': click_id_type,
                'created_at': date_str,
                'updated_at': o.get('date_modified') or date_str,
            }
            batch.append(row)

        if batch:
            try:
                payload = json.dumps(batch).encode('utf-8')
                supa_req = urllib.request.Request(SUPABASE_URL, data=payload, headers=HEADERS_SUPABASE, method='POST')
                with urllib.request.urlopen(supa_req, timeout=30) as supa_resp:
                    pass
                total_upserted += len(batch)
                print(f"💾 Guardados/Actualizados {len(batch)} pedidos en Supabase (Total acumulado: {total_upserted})")
            except Exception as e:
                print(f"❌ Error al enviar lote a Supabase: {e}")
                break

        total_processed += len(orders)
        if len(orders) < 100:
            print(f"🏁 Última página alcanzada ({len(orders)} pedidos < 100).")
            break

        page += 1
        time.sleep(0.3)

    print(f"\n🎉 Backfill completado con éxito!")
    print(f"📊 Total pedidos procesados: {total_processed}")
    print(f"📊 Total pedidos upserted en Supabase: {total_upserted}")

if __name__ == '__main__':
    run_backfill(days=90)
