# DESARROLLO_POR_FASES.md — Endtropia Hub

Contrato de ejecución por fases. **Regla estricta:** en cada ciclo se ejecuta **SOLO una fase (Fase N)** y se detiene tras completar su checklist de cierre.

---

## Fase 0 — Cimientos, Limpieza Total, InsForge, Auth/RLS y Gobernanza `[COMPLETADA]`

**Objetivo:** Dejar un repositorio limpio sin rastro de Google Ads ni Supabase, conectado a InsForge con base de datos multitenant + RLS real, login por usuario/contraseña y selector de tienda, más la memoria/gobernanza del proyecto.

### Entregables
- [x] Purga total del legado (Google Ads, Supabase, scripts antiguos, secretos hardcodeados).
- [x] Conexión InsForge (`@insforge/cli` + MCP Antigravity) y `.env.local` fuera de Git.
- [x] Migración `migrations/20261118130920_multitenant-core.sql`: `stores`, `store_members`, `store_integrations`, `orders`, `channel_expenses`, índices, triggers y RLS estricta.
- [x] App Next.js 15 en raíz (`src/`) con Tailwind 3.4, Zod y `@insforge/sdk/ssr`.
- [x] Auth SSR email/contraseña (`/login`, `/api/auth/refresh`, `src/middleware.ts`, sign-in/sign-out server actions).
- [x] Shell autenticado con `StoreSwitcher` mostrando exclusivamente las tiendas asignadas al usuario por RLS.
- [x] Documentos base (`AGENTS.md`, `MEMORY.md`, `CHANGELOG.md`, `DESARROLLO_POR_FASES.md`) y primer grafo `/graphify`.

### Criterio de Cierre (DoD)
- [x] `npm run check` pasa con código `0`.
- [x] Ningún archivo en `src/` supera 300 líneas (máximo actual: 84 líneas); `/ponytail-review` aplicado y limpio.
- [x] RLS verificada en InsForge (`db policies` sin `USING (true)`).
- [x] `graphify-out/GRAPH_REPORT.md`, `CHANGELOG.md` y `MEMORY.md` actualizados.

---

## Fase 1 — Métricas KPI de Pedidos WooCommerce, Plataformas, Pasarelas y CPA `[COMPLETADA]`

**Objetivo:** Ingestar pedidos reales de las tiendas WooCommerce y entregar el panel principal de métricas KPI, cierre por plataforma, pasarelas de pago y registro de gastos por marketplace con cálculo de CPA/ROAS/MER.

### Entregables
- **Ingesta y sincronización:**
  - [x] `POST /api/ingest/orders`: valida payload con Zod (`z.coerce.number()` para `revenue` y `order_id`), autentica por `x-webhook-secret` + `client_slug` consultando `store_integrations`, y realiza merge parcial preservando atribución (`first_platform`, `last_platform`, UTMs) y `lead_status` en `conversion_update`. Compatible con n8n hoy y envío directo desde WooCommerce mañana.
  - [x] `POST /api/stores/[id]/sync-orders`: sincronizador/backfill paginado (≤250/página) e idempotente contra `/wp-json/endtropia/v1/orders-feed` (solo `owner`/`admin`).
  - [x] Plantilla limpia de plugin WordPress en `wordpress/endtropia-woo-connector.php` (cero Google Ads, cero secretos hardcodeados, protección bots/caché y TTL 48h).
- **Motor puro de métricas (`src/lib/metrics/` + tests `node --test`):**
  - [x] KPIs globales por periodo (`7d`, `30d`, `90d`, mes actual, mes anterior, año, todo): facturación cobrada (`processing`/`completed`), pedidos cobrados, pedidos fallidos/cancelados, tasa de cierre, ticket medio (AOV), capital caído.
  - [x] Cierre por plataforma: tabla First-Touch vs Last-Touch y tasa de ventas asistidas/diferidas.
  - [x] Analítica por pasarela de pago: volumen, tasa de aprobación/rechazo, capital retenido y comisión estimada desde diccionario global (`src/lib/metrics/commissions.ts`).
  - [x] Gasto por marketplace/canal (`channel_expenses` CRUD `/api/expenses`) y cálculo en vivo de **CPA First-Touch**, **CPA Last-Touch**, **ROAS**, **MER** y **P&L multicanal**.
- **UI Dashboard (módulos ≤ 300 líneas):**
  - [x] Filtros de periodo y estado (`PeriodFilterBar`, `OrdersTableSection`).
  - [x] Tarjetas KPI ejecutivas, desglose por plataforma, analítica de pasarelas, P&L multicanal con modal `<dialog>` nativo de facturas mensuales y tabla filtrable/paginada de pedidos.

### Criterio de Cierre (DoD)
- [x] Tests `node --test` cubren el merge de `conversion_update`, cálculo de CPA/ROAS/MER y agregación de pasarelas (10/10 OK).
- [x] Ingesta validada contra el contrato real (`conversion_insert` + `conversion_update` con `revenue` string) sin pérdida de atribución.
- [x] `npm run check`, `/ponytail-review`, `/graphify`, `CHANGELOG.md` y `MEMORY.md` actualizados.

---

## Fase 2 — Centinela Antifraude y Rescate Comercial `[SIGUIENTE]`

**Objetivo:** Detectar fraude automatizado (card testing / multi-identidad) sin falsos positivos y dar al equipo comercial un flujo rápido de recuperación de pedidos caídos.

### Entregables
- **Motor puro de matching y normalización (`src/lib/fraud/identityMatching.ts` + tests `node --test`):**
  - Normalización: teléfono (solo dígitos, últimos 9), DNI/NIE/NIF (mayúsculas sin espacios/guiones, válido `>= 6` chars), email (minúsculas + `trim`), nombre (Unicode NFD sin diacríticos).
  - Filtro anti-falsos positivos (`areNamesSubstantiallyDifferent`): mismo DNI (`>= 6` chars) o `>= 2` palabras en común no se consideran titulares distintos.
  - 5 señales deterministas de clustering: misma IP pública (excluyendo `127.0.0.1` / `::1`), mismo email, mismo teléfono (`>= 8` dígitos), mismo DNI (`>= 6` chars) y mismo nombre completo (`> 6` chars con espacio).
- **Motor del Radar Global y Auditoría de 7 Vectores (`src/lib/fraud/fraudAuditor.ts` + tests `node --test`):**
  - **4 reglas de radar:**
    1. *Rescate Comercial:* cluster con `>= 2` pedidos `failed`/`cancelled` y 0 compras cobradas (`processing`/`completed`), sin filtro de importe.
    2. *Ataque Bot / Card Testing (`BOT_ATTACK`):* misma IP pública con `>= 4` fallos (`failed`/`cancelled`).
    3. *Fricción Crítica (`FRICTION`):* mismo email con `>= 3` fallos y 0 compras cobradas.
    4. *Multi-Identidad Crítica (`IDENTITY_MISMATCH` — mejorada):* **mismo teléfono (`>= 8` dígitos) O misma IP pública** con `> 1` DNI distinto o nombres sustancialmente diferentes (prioridad máxima en alertas).
  - **7 vectores forenses:** DNI, Titular, Teléfono, Email, Dirección, IP y Cadencia Temporal ($\Delta t$).
  - **Trust Score (0–100) y nivel de riesgo (`LOW`/`MEDIUM`/`HIGH`):**
    - Pedido único → `100` (`LOW`).
    - Multi-DNI o conflicto real de nombres → `15` (`HIGH`, retener envío y verificar).
    - Identidad coherente (1 DNI, sin conflicto de nombres, `<= 1` email) → `100` (`LOW`, fricción bancaria), **con mejora de cadencia:** si existe ráfaga rápida ($\min \Delta t < 60\text{s}$ en `>= 3` intentos), penaliza el Trust Score y eleva al menos a `MEDIUM` (revisión por posible script/card testing).
    - Múltiples direcciones físicas → `60` (`MEDIUM`, confirmar dirección).
    - Resto → `85` (`LOW`).
- **UI de Centinela Antifraude:** radar interactivo (tasa de rechazo, capital no cobrado, rescate comercial, ráfagas & fraude IP), clusters colapsables en la tabla de pedidos y modal forense con 2 pestañas (Seguridad vs Rescate Comercial).
- **Pipeline CRM comercial (`PATCH /api/orders/[id]/crm`):** estados `pending`/`contacted`/`recovered`/`discarded`, bitácora de notas persistida en `orders` y botones 1-clic de WhatsApp (`wa.me`) y llamada (`tel:`).
- **Opcional por tienda:** notificación Telegram para pedidos caídos configurada en `store_integrations`.

---

## Fase 3 — Onboarding Multitienda Rápido (< 2 Minutos)

**Objetivo:** Incorporar nuevas tiendas WooCommerce y gestionar accesos de clientes desde la app sin tocar SQL manualmente.

### Entregables
- Flujo de alta de tienda (`POST /api/stores`): crea atómicamente `stores` + `store_members (owner)` + `store_integrations` con `webhook_secret` criptográfico generado automáticamente.
- Generador de snippet WordPress preconfigurado por tienda (`GET /api/stores/[id]/plugin-download`) listo para pegar/instalar.
- Botón "Probar conexión WooCommerce" + disparador de backfill histórico desde la UI.
- Panel de miembros y roles por tienda (`owner`/`admin`/`viewer`) con aislamiento RLS verificado.

---

## Fase 4 — Gestión de Catálogo de Productos (Bidireccional con WooCommerce)

**Objetivo:** Permitir a cada tienda ver y editar desde la app su catálogo (stock, descripción, estado y precio) con sincronización limpia hacia WooCommerce.

### Entregables
- Migración SQL: `public.products` (con RLS por `store_id`: `woo_product_id`, `sku`, `ean`, `title`, `description`, `short_description`, `regular_price`, `sale_price`, `stock_quantity`, `stock_status`, `status`, `brand`, `condition`, `vat_type`, `image_url`, `product_url`, `attributes_json`, `sync_status`, `last_synced_at`) y `public.product_sync_logs`.
- Sincronización pull paginada desde `/wp-json/endtropia/v1/catalog-feed`.
- Vista de catálogo con búsqueda/filtros y edición inline + masiva de **stock, descripción, estado y precio**.
- Sincronización push controlada hacia WooCommerce con registro de estado (`synced`, `pending`, `error`).

---

## Fase 5 — Sincronización con Marketplaces (PcComponentes, MediaMarkt, Idealo, KuantoKusta, etc.)

**Objetivo:** Publicar y mantener sincronizados stock, precios, descripciones y estados del catálogo en marketplaces y comparadores desde una única fuente de verdad.

### Entregables
- Migración SQL: `public.marketplace_channels` y `public.product_marketplace_listings` (overrides de precio, stock, título, estado de publicación, comisión y último error por canal y tienda, con RLS por `store_id`).
- Motor de precio por canal usando `src/lib/metrics/commissions.ts` (`commission_in_price`: KuantoKusta MKP/DUO con mínimo `0,70 €` + BNPL `+1%`, y `%` Mirakl de PcComponentes / MediaMarkt aplicado al precio sin contaminar el gasto CPA).
- Generadores de feeds públicos con token seguro para comparadores (**Idealo**, **KuantoKusta**).
- Adaptadores modulares de sincronización para marketplaces API/Mirakl (**PcComponentes**, **MediaMarkt**) y arquitectura extensible para nuevos canales.
- Panel de salud de sincronización por marketplace y alertas de desajuste de stock.
