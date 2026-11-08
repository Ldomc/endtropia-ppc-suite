# Memoria del Sistema y Guía de Operaciones
**Endtropia PPC Suite — Autonomous Multi-Tenant Google Ads AI Agent & Closed-Loop Attribution**

Este archivo actúa como el registro permanente del proyecto para futuras iteraciones, nuevos agentes o desarrollo del frontend en Next.js.

---

## 1. Mapa de Credenciales y Endpoints

> **Nota:** Todos los secretos aquí referenciados deben gestionarse como variables de entorno o almacenarse exclusivamente en servicios protegidos (n8n / Supabase / wp-config.php).

| Servicio | Identificador / Clave | Función |
| :--- | :--- | :--- |
| **Supabase URL** | `https://eibcyuhcugsxxmpcnxrf.supabase.co` | API REST y base de datos central |
| **Supabase Service Key** | `sb_secret_jjP5sQw34Gc6K3FJjGEppg_XDU55oWL` | Conexión administrativa con n8n y scripts de backfill |
| **Telegram Bot Token** | `9222380540:AAHfHauo_51CNbEwZtAW1ZvC_A4QW9ZhhJk` | Bot `@Gads_tracker_bot` |
| **Telegram Chat ID** | `6018496106` | Canal de recepción de reportes y alertas |
| **Google Ads MCC (Manager)** | `1460335029` | Cuenta administradora delegada (`login-customer-id`) |
| **n8n Credential ID** | `QoMM9goRN96u9Kk1` | Conexión OAuth2 llamada `Google Ads direktorio` |
| **n8n Webhook URL** | `https://test.drxo.es/webhook/148e2784-Traking-410e-Origen-602ba17c6fda` | Endpoint de ingesta de pedidos |
| **WooCommerce Orders Feed** | `https://movilines.com/wp-json/endtropia/v1/orders-feed` | Endpoint paginado de ventas (lotes de 250) |
| **WooCommerce Feed Secret** | `Rf3vi6iIpMxC2OQCdLrujxbRAYpixS` | Cabecera de autenticación `x-feed-secret` |

---

## 2. Inventario de Tiendas / Clientes

### Cliente 1: Movilines
* **UUID en Supabase:** `e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a`
* **Slug:** `movilines`
* **Google Customer ID:** `4884058808`
* **Google Ads Conversion ID:** `AW-943886199`
* **Conversion Label:** `f-tlCMKCj8cCEPeeisID`
* **CPA Objetivo:** `10.00 €`
* **ROAS Objetivo:** `4.00x`
* **Plataforma:** WooCommerce
* **Total Pedidos Históricos en Supabase:** `2.733 pedidos reales` (Backfill ejecutado con éxito).
* **Distribución Real de Pasarelas:** Redsys, SeQura (Paga Fraccionado), Bizum, Tarjeta TPV y Cetelem.

---

## 3. Consultas Clave de Google Ads API (GAQL)

### A. Rendimiento de Campañas (Últimos 7 días)
```sql
SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status, 
  metrics.cost_micros, 
  metrics.clicks, 
  metrics.impressions, 
  metrics.conversions, 
  metrics.conversions_value 
FROM campaign 
WHERE campaign.status = 'ENABLED' 
  AND segments.date DURING LAST_7_DAYS
```

### B. Cazador de Fugas de Dinero (`search_term_view`)
```sql
SELECT 
  search_term_view.search_term, 
  campaign.name, 
  metrics.cost_micros, 
  metrics.clicks, 
  metrics.conversions 
FROM search_term_view 
WHERE segments.date DURING LAST_7_DAYS 
  AND metrics.cost_micros > 2000000 
ORDER BY metrics.cost_micros DESC 
LIMIT 50
```

### C. Resolución Dinámica de Presupuestos (GAQL Discovery Engine)
```sql
SELECT 
  campaign.id, 
  campaign.name, 
  campaign.campaign_budget 
FROM campaign 
WHERE campaign.id = 13880548551
```

---

## 4. Protocolo para Añadir una Nueva Tienda y Backfill Inicial

Consulta la guía completa y detallada en [DEPLOY_AND_ONBOARDING.md](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/DEPLOY_AND_ONBOARDING.md).

### Resumen Rápido:
1. **Google Ads MCC Endtropia (`1460335029`):**
   * Enviar solicitud de vinculación al ID de 10 dígitos del cliente. El cliente la acepta en *Acceso y Seguridad > Administradores*.
2. **En el Dashboard de Endtropia (o Supabase):**
   * Pestaña "Gestión Multi-Tienda" > Registrar cliente con su nombre, slug, Customer ID, CPA y ROAS objetivo.
3. **En el WooCommerce del cliente (`wp-content/mu-plugins/` o WPCode):**
   * Instalar `endtropia-pixel-manager.php` con sus IDs de píxel y conversión.
   * Instalar `endtropia-traffic-tracker.php` (v2.7) definiendo `define('ET_CLIENT_SLUG', 'slug-cliente');`.
   * Instalar `endtropia-catalog-feed.php` (v2.7) para verificación de stock y endpoint `/orders-feed`.
4. **Hidratación Histórica:**
   * Ejecutar `python scripts/import_woocommerce_history.py` para cargar el histórico completo de pedidos pasados con sus métodos de pago y atribución.
5. **Listo.** n8n auditará la tienda automáticamente en cada ciclo diario y registrará sus ventas y conversiones en tiempo real.
