# Módulo 02: Arquitectura de Base de Datos en Supabase (PostgreSQL)

Este documento describe la totalidad del esquema relacional, políticas de seguridad por fila (RLS), índices y restricciones de integridad en Supabase.
El esquema completo se encuentra implementado y versionado en el archivo `supabase_schema.sql`.

---

## 🔐 Seguridad y Multi-Tenancy

1. **Aislamiento Estricto por Cliente:**
   - Todas las tablas secundarias contienen la columna `client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE`.
2. **Políticas de Row Level Security (RLS):**
   - El RLS está activado en las 13 tablas sin excepción (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`).
   - El acceso en backend se efectúa mediante `SUPABASE_SERVICE_ROLE_KEY` o clientes autenticados vía `@supabase/ssr` (`supabase.auth.getUser()`).
3. **Idempotencia Garantizada:**
   - Restricciones `UNIQUE` en claves compuestas (ej. `(client_id, order_id)`, `(client_id, search_term, campaign_id)`, `(client_id, year, month)`) para impedir registros duplicados durante reintentos de red o cron jobs.

---

## 🗄️ Diccionario de Tablas (13 Tablas)

### 1. `clients`
Tabla principal de inquilinos (tiendas/cuentas).
- `id` (UUID, PK, `gen_random_uuid()`): Identificador único del cliente.
- `name` (TEXT, NOT NULL): Nombre comercial (ej. "Movilines").
- `slug` (TEXT, UNIQUE): Slug para URLs y filtros.
- `google_customer_id` (TEXT, NOT NULL): ID de la cuenta de Google Ads (10 dígitos).
- `login_customer_id` (TEXT): ID de la cuenta administradora (MCC).
- `cpa_target` (NUMERIC, Default: 10.0): CPA objetivo para el cálculo de ROAS y márgenes.
- `roas_target` (NUMERIC, Default: 4.0): ROAS meta.
- `platform` (TEXT, Default: 'woocommerce'): Plataforma de comercio electrónico.
- `active` (BOOLEAN, Default: true): Estado operativo de la cuenta.

### 2. `attribution_orders`
Registro de pedidos y trazabilidad First-Party / Forense.
- `id` (UUID, PK): Identificador interno.
- `client_id` (UUID, FK `clients.id`): Inquilino propietario.
- `order_id` (BIGINT, NOT NULL): Número de pedido en WooCommerce.
- `revenue` (NUMERIC, NOT NULL): Importe neto cobrado.
- `moneda` (TEXT, Default: 'EUR'): Moneda de facturación.
- `first_platform` (TEXT, NOT NULL): Canal de entrada (First Touch).
- `last_platform` (TEXT): Canal de cierre (Last Touch).
- `days_to_purchase` (NUMERIC): Latencia temporal en días desde el primer contacto.
- `device_type` (TEXT): Dispositivo de compra (`mobile`, `desktop`, `tablet`).
- `click_id` (TEXT): Identificador `gclid`, `wbraid` o `gbraid`.
- `click_id_type` (TEXT): Tipo de Click ID registrado.
- `estado` (TEXT): Estado en WooCommerce (`completed`, `processing`, `cancelled`, `failed`, `pending`).
- `customer_name` (TEXT): Nombre y apellidos del comprador.
- `customer_email` (TEXT): Correo electrónico del cliente.
- `customer_phone` (TEXT): Teléfono de contacto.
- `customer_dni` (TEXT): NIF, DNI o CIF para facturación.
- `customer_ip` (TEXT): Dirección IP pública del cliente.
- `payment_method` (TEXT): Slug de la pasarela (`redsys`, `bizum`, `sequra`, `cetelem`, `stripe`).
- `payment_method_title` (TEXT): Título legible de la pasarela.
- `lead_status` (TEXT): Estado CRM para rescate (`pending`, `contacted`, `recovered`, `discarded`).
- `crm_notes` (TEXT): Bitácora de seguimiento comercial.
- `created_at` (TIMESTAMPTZ, NOT NULL): Fecha de creación del pedido.
- *Constraint:* `UNIQUE (client_id, order_id)`

### 3. `search_terms`
Términos de búsqueda reales extraídos vía GAQL.
- `id` (UUID, PK)
- `client_id` (UUID, FK)
- `search_term` (TEXT, NOT NULL): Término exacto tecleado por el usuario.
- `campaign_id` (TEXT, NOT NULL) / `campaign_name` (TEXT)
- `ad_group_id` (TEXT, NOT NULL) / `ad_group_name` (TEXT)
- `impressions` (BIGINT) / `clicks` (BIGINT) / `cost` (NUMERIC) / `conversions` (NUMERIC)
- `is_gold_mine` (BOOLEAN): Marcador de término ganador de alta rentabilidad.
- `is_friction` (BOOLEAN): Marcador de término con alto gasto y 0 conversiones.
- `is_negative` (BOOLEAN): Si ya ha sido negativizado.
- `ai_recommendation` (TEXT) / `ai_status` (TEXT): Diagnóstico emitido por Gemini.
- *Constraint:* `UNIQUE (client_id, search_term, campaign_id, ad_group_id)`

### 4. `keywords`
Inventario de palabras clave activas y en pausa en Google Ads.
- `id` (UUID, PK)
- `client_id` (UUID, FK)
- `keyword_id` (TEXT, NOT NULL): ID del criterio en Google Ads.
- `keyword_text` (TEXT, NOT NULL)
- `match_type` (TEXT): `EXACT`, `PHRASE`, `BROAD`.
- `status` (TEXT): `ENABLED`, `PAUSED`, `REMOVED`.
- `clicks`, `impressions`, `cost`, `conversions`, `quality_score`.

### 5. `campaign_budgets`
Presupuestos diarios y control de gasto por campaña.
- `campaign_id`, `campaign_name`, `daily_budget`, `spend_today`, `status`.

### 6. `campaign_device_bid_modifiers`
Modificadores de puja bidireccionales por dispositivo (Móvil, Ordenador, Tablet).
- `campaign_id`, `device` (`MOBILE`, `DESKTOP`, `TABLET`), `bid_modifier` (-100% a +900%).

### 7. `ad_audiences`
Segmentos de audiencia y listas de remarketing sincronizadas.
- `audience_id`, `name`, `status`, `target_type`.

### 8. `auction_insights`
Datos de cuota de impresiones frente a competidores en la subasta.
- `domain`, `impression_share`, `overlap_rate`, `position_above_rate`.

### 9. `pmax_performance_audit`
Métricas de rendimiento desglosadas para campañas Performance Max.
- `asset_group_id`, `asset_group_name`, `conversions`, `roas`.

### 10. `fixed_costs`
Costes fijos mensuales para el cálculo de EBITDA y rentabilidad neta.
- `concept`, `amount_monthly`, `category`.

### 11. `client_financial_history`
Cierre contable mensual y consolidación multicanal.
- `year`, `month`, `gross_revenue`, `ad_spend`, `net_profit`, `blended_roas`.
- *Constraint:* `UNIQUE (client_id, year, month)`

### 12. `manual_expense_invoices`
Facturas manuales y gastos variables imputados (ej. comisiones de Idealo, cuotas de pasarelas).
- `invoice_number`, `vendor`, `amount`, `date`, `category`.

### 13. `ad_audit_recommendations`
Registro histórico de auditorías y sugerencias emitidas por el Director AI.
- `recommendation_type`, `payload`, `status`, `applied_at`.

---

## ⚡ Índices de Rendimiento Obligatorios

```sql
-- Consultas rápidas de atribución y matching forense
CREATE INDEX idx_attribution_orders_client_date ON attribution_orders(client_id, created_at DESC);
CREATE INDEX idx_attribution_orders_ip ON attribution_orders(client_id, customer_ip);
CREATE INDEX idx_attribution_orders_email ON attribution_orders(client_id, customer_email);
CREATE INDEX idx_attribution_orders_phone ON attribution_orders(client_id, customer_phone);
CREATE INDEX idx_attribution_orders_dni ON attribution_orders(client_id, customer_dni);
CREATE INDEX idx_attribution_orders_status ON attribution_orders(client_id, estado);

-- Búsquedas y auditorías en Search Terms
CREATE INDEX idx_search_terms_lookup ON search_terms(client_id, cost DESC);
CREATE INDEX idx_search_terms_friction ON search_terms(client_id, is_friction) WHERE is_friction = true;
CREATE INDEX idx_search_terms_gold_mine ON search_terms(client_id, is_gold_mine) WHERE is_gold_mine = true;
```

