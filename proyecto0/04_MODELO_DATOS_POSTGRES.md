# Modelo de Datos PostgreSQL 16 (Actual + Mejoras de Escala)

Referencia directa del esquema actual en `_ref/migrations/` más las ampliaciones necesarias para **1.000+ tiendas simultáneas**.

---

## 1. Reglas Innegociables de Base de Datos y Seguridad (RLS)

1. **PostgreSQL 16 Self-Hosted + `pgbouncer`:** todas las migraciones viven en `migrations/<timestamp>_<kebab>.sql`, sin `BEGIN`/`COMMIT` internos, aplicadas idempotente con `db-migrate.mjs` (`public._schema_migrations`).
2. **Aislamiento RLS por transacción:** las peticiones de usuario ejecutan `SET LOCAL ROLE authenticated` y `set_config('app.current_user_id', userId, true)` para que `auth.uid()` resuelva al usuario.
3. **Políticas estrictas en el 100% de `public`:**
   - `REVOKE ALL ON public.<tabla> FROM anon, authenticated;` antes de dar `GRANT` mínimos.
   - Cero `USING (true)` en tablas de negocio; siempre `public.has_store_role(store_id, ARRAY[...])` (`SECURITY DEFINER`, `SET search_path = pg_catalog, public, pg_temp`).
   - Trigger `BEFORE UPDATE` con `public.prevent_store_id_change()` para hacer `store_id` inmutable.
4. **Tablas de secretos aisladas (`REVOKE ALL` para `anon` y `authenticated`):**
   - `public.store_integrations` (WooCommerce keys/secrets, Telegram bot token).
   - `public.store_marketplace_credentials` (`api_key`, `secondary_api_key` por tienda y canal).
   - Lectura exclusiva desde servidor con rol privilegiado (`admin`).

---

## 2. Tablas y RPCs Actuales (Referencia en `_ref/migrations/`)

| Isla / Dominio | Tablas | RPCs / Funciones clave |
| :--- | :--- | :--- |
| **Auth & SaaS Core** | `auth.users`, `auth.sessions`, `public.stores`, `store_members`, `platform_admins`, `store_invitations`, `store_integrations` | `auth.uid()`, `has_store_role()`, `prevent_store_id_change()`, `prevent_last_owner_removal()`, `create_store_with_owner()`, `claim_store_invitation()`, `admin_list_stores()`, `admin_list_users()` |
| **Gobernanza Modular** | `public.store_modules` (`store_id`, `module_key`, `enabled`, `settings` JSONB) | — |
| **Métricas & Antifraude** | `public.orders`, `public.channel_expenses` | `upsert_orders_batch()`, `get_store_kpi_bundle()`, `get_store_advanced_insights()`, `find_order_forensic_candidates()` |
| **Catálogo PIM** | `public.products`, `product_channel_overrides`, `stock_reservations`, `system_jobs` | `upsert_products_batch()`, `get_store_categories()` |
| **Marketplaces & Pedidos** | `public.store_marketplace_configs`, `store_marketplace_credentials`, `channel_clicks`, `marketplace_orders` | `get_channel_click_audit()`, `reserve_stock_for_marketplace_order()` (`FOR UPDATE`), `commit_marketplace_order_reservations()` |

---

## 3. Ampliaciones Obligatorias en `proyecto0` para 1.000+ Tiendas

1. **`public.store_daily_kpis` (Nueva en Fase 2):**
   - Agregación diaria pre-calculada `(store_id, kpi_date, platform, gateway)` con pedidos, facturación, neto, reembolsos y gasto.
   - Evita escanear millones de filas de `orders` en cada apertura de `/`.
2. **`public.product_channel_states` (Nueva en Fase 4):**
   - Estado precalculado por `(store_id, product_id, channel_key)`: `publish_status`, `calculated_price`, `net_stock`, `sync_status`, `last_sync_error`, `last_synced_at`.
   - Alimenta la **columna única `Canales`** de `/catalog` en `O(1)` y elimina el bug de pisar `products.last_sync_error` entre canales.
3. **Índices compuestos y Cursor Pagination (Desde Fase 0/2/4):**
   - `orders (store_id, created_at DESC, id DESC)` y `products (store_id, updated_at DESC, id DESC)` para keyset pagination sin `OFFSET`.
   - `system_jobs (status, run_after, store_id)` con `FOR UPDATE SKIP LOCKED` para el worker asíncrono.
