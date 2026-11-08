#!/usr/bin/env python3
"""
Script de Importación Masiva e Idempotente de Pedidos WooCommerce -> Supabase
- Conecta con /wp-json/endtropia/v1/orders-feed de la tienda.
- Paginación segura (máximo 250 por página, pausa de 0.4s entre llamadas).
- Inserción en Supabase con resolution=merge-duplicates (cero duplicados).
"""

import sys
import time
import json
import ssl
import urllib.request

# Configuración
STORE_FEED_URL = "https://movilines.com/wp-json/endtropia/v1/orders-feed"
FEED_SECRET = "Rf3vi6iIpMxC2OQCdLrujxbRAYpixS"
START_DATE = "2026-06-14"
CLIENT_ID = "e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a"

SUPABASE_URL = "https://eibcyuhcugsxxmpcnxrf.supabase.co"
SUPABASE_KEY = "sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL"

def run_import():
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE

    print(f"🚀 Iniciando importación de pedidos desde {START_DATE}...")
    
    page = 1
    limit = 250
    total_imported = 0
    total_pages = 1

    while page <= total_pages:
        feed_url = f"{STORE_FEED_URL}?secret={FEED_SECRET}&created_after={START_DATE}&limit={limit}&page={page}"
        req = urllib.request.Request(
            feed_url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        )

        try:
            with urllib.request.urlopen(req, context=ctx, timeout=20) as resp:
                if page == 1:
                    total_count = resp.headers.get("X-WP-Total", "0")
                    total_pages = int(resp.headers.get("X-WP-TotalPages", "1"))
                    print(f"📊 Total de pedidos detectados en WooCommerce: {total_count} (en {total_pages} páginas)")

                orders_data = json.loads(resp.read().decode("utf-8"))
        except Exception as e:
            print(f"❌ Error al consultar página {page} de WooCommerce: {e}")
            break

        if not orders_data:
            print(f"Página {page} vacía. Fin de la lectura.")
            break

        # Transformar para Supabase
        supabase_payload = []
        for o in orders_data:
            supabase_payload.append({
                "client_id": CLIENT_ID,
                "order_id": int(o.get("order_id")),
                "user_id": int(o.get("customer_id")) if o.get("customer_id") else None,
                "revenue": float(o.get("revenue", 0)),
                "moneda": o.get("currency", "EUR"),
                "estado": o.get("status", "pending"),
                "first_platform": o.get("first_platform") or "Directo",
                "first_detail": o.get("first_detail") or "",
                "last_platform": o.get("last_platform") or o.get("first_platform") or "Directo",
                "last_detail": o.get("last_detail") or "",
                "landing_page": o.get("landing_page") or "",
                "device_type": o.get("device_type") or "",
                "utm_source": o.get("utm_source") or "",
                "utm_campaign": o.get("utm_campaign") or "",
                "click_id": o.get("click_id") or "",
                "click_id_type": o.get("click_id_type") or "",
                "days_to_purchase": float(o.get("days_to_purchase", 0)) if o.get("days_to_purchase") is not None else 0,
                "payment_method": o.get("payment_method") or "",
                "payment_method_title": o.get("payment_method_title") or "",
                "customer_name": o.get("customer_name") or "",
                "customer_email": o.get("customer_email") or "",
                "customer_phone": o.get("customer_phone") or "",
                "customer_dni": o.get("customer_dni") or "",
                "customer_address": o.get("customer_address") or "",
                "customer_postcode": o.get("customer_postcode") or "",
                "customer_ip": o.get("customer_ip") or "",
                "created_at": o.get("date_created")
            })

        # Insertar en Supabase con merge-duplicates
        supa_url = f"{SUPABASE_URL}/rest/v1/orders_attribution?on_conflict=client_id,order_id"
        supa_req = urllib.request.Request(
            supa_url,
            data=json.dumps(supabase_payload).encode("utf-8"),
            headers={
                "apikey": SUPABASE_KEY,
                "Authorization": f"Bearer {SUPABASE_KEY}",
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates",
                "User-Agent": "supabase-admin-service"
            },
            method="POST"
        )

        try:
            with urllib.request.urlopen(supa_req, timeout=30) as supa_resp:
                total_imported += len(supabase_payload)
                print(f"  ✓ [Lote {page}/{total_pages}] {len(supabase_payload)} pedidos sincronizados en Supabase. (Acumulado: {total_imported})")
        except urllib.error.HTTPError as he:
            err_body = he.read().decode("utf-8")
            print(f"❌ Error en Supabase (Lote {page}): HTTP {he.code} - {err_body}")
            break
        except Exception as e:
            print(f"❌ Error al enviar lote a Supabase: {e}")
            break

        page += 1
        time.sleep(0.4) # Pausa de seguridad para el servidor

    print(f"\n🎉 ¡Sincronización finalizada! Total de pedidos procesados: {total_imported}")

if __name__ == "__main__":
    run_import()

