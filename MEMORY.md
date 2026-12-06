# MEMORY.md — Endtropia Hub

Mapa ejecutivo de arquitectura, islas activas, invariantes y bloqueos vigentes.
**Regla de seguridad:** Nunca contiene secretos ni claves API. El historial detallado versión por versión vive en `CHANGELOG.md`.

---

## 1. Infraestructura y Stack

| Concepto | Valor |
| :--- | :--- |
| **Base de Datos** | PostgreSQL 16 Self-Hosted (`hub-endtropia-db`, esquema `auth` + `public` vía `DATABASE_URL`, migraciones con `npm run db:migrate`) |
| **Auth & Cliente BD** | Sesiones SSR nativas (`et_session` `httpOnly` en `auth.sessions`, hashing `scrypt`) + capa SQL `src/lib/db/` (`pg`, RLS por transacción) |
| **Runtime** | Next.js 15 App Router (raíz `src/`), TypeScript estricto, Tailwind 3.4, Zod, `@astryxdesign/core` |
| **Tests & Check** | `npm run check` (`tsc --noEmit` + `next lint` + `node --test` nativo + `next build`) |
| **Gobernanza** | ≤ 300 líneas/archivo en `src/`; Ponytail estricto; 0 Google Ads; 0 Supabase; 0 InsForge SDK |

---

## 2. Mapa de Islas / Módulos (Contratos Locales)

Cada isla principal en `src/lib/` dispone de su propio `README.md` con entradas, salidas, tablas BD e invariantes. Al trabajar en una isla, **no modificar islas ajenas**.

| Isla | Código | Tablas BD / RPCs | Estado |
| :--- | :--- | :--- | :---: |
| **M00 Capa SQL & RLS** | `src/lib/db/` (`pool.ts`, `queryBuilder.ts`, `queryExecutor.ts`, `sqlCompiler.ts`) | `auth.uid()`, `public.*`, `npm run db:migrate` (`_schema_migrations`) | Activa (`v0.10.0`) |
| **M01 Auth & RLS** | `src/lib/auth/`, `src/lib/insforge/` (factory alias) | `auth.users`, `auth.sessions`, `auth.user_mfa`, `auth.mfa_challenges`, `auth.rate_limits`, `auth.password_resets`, `stores`, `store_members`, `platform_admins`, `store_invitations`, `has_store_role()` | Activa (`v0.14.5`) |
| **M02 Tiendas, Módulos & Onboarding** | `src/lib/stores/`, `src/lib/modules/` (`moduleRegistry.ts`, `moduleFilters.ts`), `wordpress/endtropia-woo-connector.php` (v3.6.1) | `store_integrations` (aislada `REVOKE ALL`, incluye `telegram_bot_token` opcional), `store_modules` | Activa (`v0.13.1`) |
| **M03 Métricas & P&L** | `src/lib/metrics/`, `src/lib/cache/` | `orders`, `store_daily_kpis`, `channel_expenses`, `get_store_kpi_bundle()`, `get_store_advanced_insights()`, `refresh_store_daily_kpis()` | Activa (`v0.13.6`) |
| **M04 Antifraude & CRM** | `src/lib/fraud/` | `orders`, `find_order_forensic_candidates()` | Activa |
| **M05 Catálogo PIM** | `src/lib/catalog/`, `src/lib/ingest/` | `products`, `product_channel_overrides`, `product_channel_states`, `stock_reservations`, `upsert_products_batch()`, `get_store_categories()` | Activa |
| **M06 Cola `system_jobs`** | `src/lib/jobs/`, `/api/cron/process-jobs` | `system_jobs`, `claim_system_jobs()` (`FOR UPDATE SKIP LOCKED`) | Activa (`v0.13.4`) |
| **M10 Mirakl Plug&Play** | `src/lib/marketplaces/` (`registry.ts`, `channelCatalog.ts`, `hubCatalog.ts`, `cronSync.ts`, `configDiff.ts`, `shared/`, `mirakl/`, `orders/`), `/api/stores/[id]/marketplaces/*`, `/api/cron/{sync-marketplaces,process-orders}` | `store_marketplace_configs`, `store_marketplace_credentials` (aislada `REVOKE ALL`), `marketplace_orders`, `reserve_stock_for_marketplace_order()`, `commit_marketplace_order_reservations()`, `get_store_categories()` (`SECURITY INVOKER`) | 9 canales Mirakl + OF61/AF01 + Isla 6A (`v0.13.1`) |
| **M11 Comparadores & Feeds XML/IA** | `src/lib/marketplaces/{idealo,kuantokusta,catalogFeeds,shared}/`, `/api/feeds/{idealo,kuantokusta,catalog}/`, `/c/idealo/[storeSlug]/[productId]` | `channel_clicks`, `get_channel_click_audit()`, `store_marketplace_configs`, `store_marketplace_credentials`, `store_modules` (`feed_*`) | Idealo + KuantoKusta (XML + KMS) + Google/Meta/OpenAI (`v0.14.3`) |
| **M12 BackMarket API** | `src/lib/marketplaces/backmarket/`, `/api/stores/[id]/marketplaces/backmarket/*` | `store_marketplace_configs`, `store_marketplace_credentials` (aislada `REVOKE ALL`), `store_modules` (`marketplace_backmarket`), `marketplace_orders` | Activa (`v0.13.1`) |
| **M06B Conciliación Stock** | `src/lib/reconciliation/`, `src/components/reconciliation/`, `/reconciliation` | `products`, `product_channel_overrides`, `stock_reservations`, `store_modules` (`stock_reconciliation`) | Activa (`v0.12.0`) |
| **M07 Incidencias & Mensajería** | `src/lib/incidents/`, `src/components/incidents/`, `/incidents`, `/api/stores/[id]/incidents*`, `/api/cron/sync-incidents` | `marketplace_threads`, `marketplace_messages`, Mirakl `M11`/`M12`/`M13`/`OR43`/`OR64` + BackMarket SAV (`/ws/sav*`), `store_modules` (`incident_center`) | Activa (`v0.14.11`) |
| **M08 R2 BYOS Storage** | `src/lib/storage/`, `src/components/StoreStorageR2Card.tsx`, `/api/stores/[id]/storage` | `store_storage_configs` (aislada `REVOKE ALL`), S3v4 puro `node:crypto` | Activa (`v0.15.0`) |

---

## 3. Reglas de Negocio e Invariantes Cerrados

1. **Pedidos cobrados:** Solo `processing` y `completed` suman a facturación cobrada (`pending`, `on-hold`, `failed`, `cancelled`, `refunded` fuera).
2. **Periodo por defecto:** `this_month` («Este mes») con persistencia en `localStorage` (`endtropia_active_period`) gestionada desde el selector contextual en cabecera de `/`, `/orders` y `/fraud`.
3. **Preservación en `conversion_update`:** Nunca sobrescribe `first_platform`, `last_platform`, UTMs ni `lead_status`; usa `z.coerce.number()` para strings PHP.
4. **Centinela Antifraude (`/fraud`) y Pedidos (`/orders`):** Antifraude y Rescate Comercial aplican estrictamente al checkout propio WooCommerce (excluyendo pedidos de marketplaces vía `isMarketplaceOriginOrder()`); multi-identidad por teléfono e IP pública; ráfagas rápidas (`< 60s`, `>= 3` intentos) penalizan Trust Score; mini-CRM soporta `lead_status = 'fraud'` (excluido de rescate); `/operations` y `/marketplace-orders` redirigen a `/orders`.
5. **Conector WooCommerce v3.6.1 (Zero-Overhead):** Candados atómicos en `wp_options` (`HTTP 429 Retry-After: 30`), TTL huérfano 90s, `@set_time_limit(60)`, transient 5 min en `COUNT(1)`, máx 100 refs/página, webhooks `blocking => false`, anti-bucles `X-Sync-Origin: hub` + SHA-256, y endpoint `POST /wp-json/endtropia/v1/order-create` idempotente (`calculate_totals(true)`, `wc_maybe_reduce_stock_levels`, retorno `updated_stocks`).
6. **Estándar Universal de Precios y Comisión Neta (todos los marketplaces):**
   - Fórmula obligatoria en cualquier integración presente o futura (Mirakl, KuantoKusta, BackMarket, Amazon, etc.): **gross-up de comisión neta** `PVP / (1 - tasaEfectiva / 100)` (tope `95%`) vía `calculateOfferPrice()` (`src/lib/marketplaces/shared/pricing.ts`, re-exportado en `mirakl/pricing.ts`), donde `tasaEfectiva = (tasaBase + recargos) * (1 + ivaComision / 100)` (ej. BNPL +1% e IVA comisión en KuantoKusta), con redondeos opcionales `.95`/`.99`. Garantiza cobrar íntegro el PVP de WooCommerce tras comisiones. En BackMarket el grado `9` (`Premium`) usa `rate_refurbished` (no `rate_new`).
   - Reglas editables por categoría de WooCommerce (`% Nuevo` vs `% Reacondicionado`) con **herencia automática Padre → Subcategorías** y prioridad de excepción hija.
   - Estados `pa_estado` detectados dinámicamente solo sobre productos con `stock_quantity > 0` (sin precarga hardcodeada). Si un producto tiene `pa_estado` vacío o sin mapear, **se omite del feed/CSV** (jamás fallback a `Nuevo`/`NEW`); en Mirakl registra `[Canal] ...` en `products.last_sync_error`.
   - Feeds XML servidos en tiempo real mediante **Capability URL privada `hash32`** (`/api/feeds/<canal>/<storeSlug>_<hash32>.xml`, `timingSafeEqual`, `401` uniforme, sin FTP).
7. **Crons automatizados (n8n) & Motor de Pedidos (Isla 6A):**
   - `POST /api/cron/sync-marketplaces` (Mirakl + BackMarket vía `cronSync.ts`, fail-closed por `store_modules` + `enabled = true`) y `POST /api/cron/process-orders` autenticados con `CRON_SECRET` (`timingSafeEqual`, solo cabecera).
   - PcComponentes producción Mirakl: `https://pccomponentes-prod.mirakl.net`.
   - Auto-aceptación multi-pedido (Mirakl `OR11`/`OR21` + KuantoKusta KMS + BackMarket): reserva atómica previa vía `reserve_stock_for_marketplace_order()`, rollback ante error de API, **rechazo siempre manual** cuando falta stock (`insufficient_stock` + alerta en app + Telegram opcional por tienda) e inyección idempotente a WooCommerce con cierre `committed` de reservas.
8. **Gobernanza SaaS `/admin` & Visibilidad `/marketplaces` (`v0.13.1`):**
   - `store_modules`: `18` implementados + `7` `Próximamente` bloqueados en UI y API (`Object.hasOwn` contra claves de prototipo, preservando `settings` JSONB si se omite en `PATCH`). En `/marketplaces`, «Tus canales» solo muestra canales con `implementedInHub && moduleEnabled === true` (freeze activo en `movilines`).
9. **Propuestas congeladas / futuras:** Tracking remoto `s.js` congelado; metabox First/Last Touch en WP Admin diferido; en `orderEngineCore` (Isla 6A), inyección inmediata a WooCommerce (o re-consulta en caliente) justo tras `acceptOrder()` para eliminar la ventana hasta el siguiente cron; **Isla B (`M07B`)** Soporte Web Email-First (Resend/SMTP + Inbound + enlace ligero R2) pendiente sobre `M08` R2 BYOS.

---

## 4. Estado de Fases

* **Fases 0, 1, 2, 3 (+3B), 4:** Completadas.
* **Fase 5A (Motor Mirakl, Piloto PcComponentes, Bloque 0 Plug-and-Play):** Código completo (`v0.8.3`). **Único pendiente operativo:** activar `marketplace_pccomponentes` en `/admin`, ejecutar Volcado Completo (`📦`) de Movilines y validar 1 subida real con API Key de PcComponentes.
* **Fase 5B (4 Islas Independientes — COMPLETADA):** **`5B-1` MediaMarkt Mirakl (`v0.8.2`)** · **`5B-2` Idealo XML Feed + Click Tracker CPC Forense (`v0.7.9`)** · **`5B-3` KuantoKusta XML Feed `hash32` + Tarifas MKP/DUO (`v0.8.1`)** · **`5B-4` Pestaña Marketplaces en `ProductDetailDialog` (`v0.8.4`)**.
* **Fase 5C (Escalado por Familias):**
  - **Isla 5C-1 Mirakl MMP (`M10` vía `registry.ts`) `[COMPLETADA — v0.11.1]`:** 9 canales activos en código (`pccomponentes`, `mediamarkt`, `carrefour`, `phonehouse`, `worten`, `elcorteingles`, `conforama`, `decathlon`, `pixmania`) con perfil `"es_fiscal"` (10 cols), URL API personalizada SSRF-safe y autodescubrimiento en vivo **`OF61`** (`GET /api/offers/states`) + **`AF01`** (`GET /api/additional_fields`). `fnac` diferido pendiente de confirmar Mirakl vs API nativa Fnac Darty. Todos en `enabled = false` sobre `movilines`.
  - **Isla 5C-2 Feeds Catálogo & Comercio IA (`M11B`, con `shared/feedLoader.ts`) `[COMPLETADA — v0.11.0]`:** Google Shopping (Merchant Center XML RSS 2.0, sin Google Ads API), Meta Catalog (XML RSS 2.0) y OpenAI Product Feed (JSONL ChatGPT Shopping) con Capability URL `hash32`, herencia de categorías, resta de `stock_reservations` y mapeo estricto de `pa_estado` (`enabled = false` en `movilines`).
  - **Isla 5C-3 APIs Propias (`M12+`):** **`5C-3a` BackMarket `[COMPLETADA — v0.13.0]`** (`src/lib/marketplaces/backmarket/`, CSV 20 cols multi-mercado UE, `POST /ws/listings` + `GET /ws/tasks/{id}` + pedidos `/ws/orders` en Isla 6A, `enabled = false` en `movilines`); pendientes: Wallapop (`5C-3b`), Amazon (SP-API), Temu, AliExpress, Shein.
* **Fase 6 (Pedidos & Stock):** **`6A` Motor Unificado de Pedidos & Auto-Aceptación de Marketplaces `[COMPLETADA — v0.9.1]`** (`marketplace_orders` + `reserve_stock_for_marketplace_order()` + `commit_marketplace_order_reservations()` + Mirakl `OR11`/`OR21` + KuantoKusta KMS paginado + conector WP v3.6.1 `order-create` + Telegram opcional por tienda) · **`6B` Radar de Conciliación Semántica de Stock `[COMPLETADA — v0.12.0]`** (`src/lib/reconciliation/`, ruta `/reconciliation`, auditoría pasiva de descuadres/semántica + liberación limpia de `stock_reservations` caducadas).
* **Fase 7 — Centro Unificado de Incidencias y Mensajería `[COMPLETADA — v0.14.0 · Reforzada v0.14.11]`:** Bandeja `/incidents` con `marketplace_threads`/`marketplace_messages` (RLS estricto), gating fail-closed por `store_modules.incident_center` + CSRF, adaptadores aislados Mirakl (`M11`/`M12`/`M13`/`OR43`/`OR64`) y BackMarket SAV (`/ws/sav*`), sync incremental + cron `/api/cron/sync-incidents` (`incident_center` en `defaultEnabled: false`).
* **Fase 8 — Almacenamiento R2 BYOS & Soporte Web Email-First:** **`8A` Almacenamiento Cloudflare R2 BYOS (`M08`) `[COMPLETADA — v0.15.0]`** (`store_storage_configs`, firma S3v4 pura con `x-amz-checksum-sha256`, CORS + lifecycle `tmp/` 24h en `/stores`) · **`8B` Soporte Web Email-First (`M07B`) `[PENDIENTE]`** (Resend/SMTP con tracking + Inbound Webhook + enlace ligero para adjuntos a R2).

---

## 5. Inventario de Tiendas y Preguntas Abiertas

| Tienda | Slug | UUID (InsForge) | Moneda |
| :--- | :--- | :--- | :---: |
| **Movilines** | `movilines` | `098a2cf4-ca73-4bc1-b25d-71b62b9ecf66` | `EUR` |
| **Zomvy** | `zomvy` | `cf2feb09-b136-47c9-b753-3f07325766ed` | `EUR` |

1. **Prueba real PcComponentes (Fase 5A):** A la espera de API Key real/eval de Movilines para confirmar `OF01` 202 + `OF02` `COMPLETE`.
2. **Advisor InsForge:** Confirmar si suprimir los 2 avisos estructurales esperados (`rls-no-policy` en `store_integrations` y `dangerous-function` en `has_store_role`).
3. **URLs Sandbox Carrefour y PhoneHouse (`Isla 5C-1`):** `flujos/*.json` solo documenta hosts `prod` (`carrefoures-prod.mirakl.net`, `phonehousespain-prod.mirakl.net`); sin URLs `test` verificadas (`getMiraklBaseUrl` falla cerrado en `environment === "test"`).
4. **Canales Mirakl diferidos sin especificación (`Isla 5C-1b`):** `worten` (stub `enabledInUi: false` sin flujo en `flujos/`), `fnac`, `elcorteingles`, `conforama`, `decathlon` y `pixmania` carecen de host Mirakl, cabecera CSV y códigos `OF61` verificables en el repo (mitigado con `OF61/AF01`, URLs editables por entorno y selector `csv_profile`).
5. **Parámetro `OF01` `import_mode` (`v0.14.7`):** Corregido en `client.ts` para enviar `import_mode` dentro del cuerpo `multipart/form-data` conforme a `doc_mirakl` y `flujos/feed global`; pendiente validación en subida real junto con la prueba operativa de PcComponentes/MediaMarkt.
