# MEMORY.md — Endtropia Hub

Memoria viva de arquitectura, decisiones técnicas, estado actual y preguntas abiertas.
**Regla de seguridad:** Este archivo nunca contiene secretos, contraseñas ni claves API.

---

## 1. Contexto de Infraestructura (InsForge)

| Concepto | Valor |
| :--- | :--- |
| **Proyecto InsForge** | `Endtropia-Hub` (`9fae47ac-6857-4261-b53c-2e0c6b5d19d4`) |
| **App Key / Región** | `6v8a37cs` / `eu-central` |
| **Base URL** | `https://6v8a37cs.eu-central.insforge.app` |
| **Comunicación IDE/CLI** | `@insforge/cli` vinculado + MCP Server instalado para Antigravity |
| **Runtime App** | Next.js 15 (App Router, raíz del repo) + `@insforge/sdk/ssr` + Tailwind 3.4 |
| **Auth InsForge** | Email + contraseña (`minLength: 6`, `verifyEmailMethod: code`). OAuth (Google/GitHub) disponible pero no expuesto en UI por YAGNI. |

---

## 2. Estado de Fases

- **Fase 0 — Cimientos, Limpieza, InsForge, Auth/RLS y Gobernanza:** **Completada** (commit `0a021a4`, tag `legacy-gads-final`).
- **Fase 1 — Métricas KPI de Pedidos WooCommerce, Plataformas, Pasarelas y CPA (+ Paso 1B Escalabilidad SaaS):** **Completada** (commit `066dc46`).
- **Fase 2 — Centinela Antifraude y Rescate Comercial:** **Completada** (commit `23237ac`).
- **Fase 3 — Onboarding Multitienda Rápido (< 2 Minutos) + Fase 3B (Super Admin, Invitaciones y `/signup` por variable):** **Completada** (commit `1be3b9f` + Fase 3B, 25/25 tests nativos).
- **Elevación UI/UX (shadcn/ui + High-End Visual Design):** **Completada** (versión `0.5.0`, integración de `shadcn/ui`, Double-Bezel hardware architecture, navegación flotante tipo isla, selector de tiendas Radix, segmented control de periodos, 29/29 tests nativos pasando, cero archivos > 300 líneas).
- **Separación de Espacios y Monitor de Webhooks:** **Completada** (versión `0.5.1`, división en Rendimiento `/` y Operaciones `/operations`, `WebhookHealthBadge` en tiempo real, registro de errores nativo WC en plugin, preservación de ruta en `StoreSwitcher`).
- **Soporte Dual de Tema (Light & Dark Theme):** **Completada** (versión `0.5.2`, integración de `next-themes`, toggle de tema interactivo en `AppShell`, tokens semánticos completos en `:root` y `.dark`, 29/29 tests pasando, 0 archivos > 300 líneas).
- **Marca Blanca en Navbar, Limpieza de Cabeceras y Comisiones Negociadas:** **Completada** (versión `0.5.3`, navbar con StoreSwitcher como marca blanca protagonista, eliminación de cabeceras redundantes en `/` y `/operations`, traslado de `WebhookHealthBadge` a `/stores`, filtro de periodos compacto con preservación de ruta, gestión CRUD de comisiones bancarias/TPV por tienda en base de datos InsForge, 30/30 tests nativos pasando, cero archivos > 300 líneas).
- **Bento Cards de Pasarelas, Fechas Avanzadas y Trust Score en Operaciones:** **Completada** (versión `0.5.4`, desacople dinámico de pasarelas como Google Pay `googlepayredirecredsys`, visualización en tarjetas Bento con barra dual verde/roja y capital atrapado, selector de periodos modal con rangos personalizados y meses cerrados, reemplazo de columna `FIRST → LAST` por `TRUST SCORE` en la tabla de operaciones, 35/35 tests nativos pasando, cero archivos > 300 líneas).
- **Islas de Analítica Avanzada (v0.5.5):** **Completada** (versión `0.5.5`, variación vs periodo previo MoM/YoY en KPIs principales, mapa de calor 7x24 de concentración horaria de pedidos, desglose geográfico por ciudad compradora y cuota por tipo de dispositivo móvil vs escritorio, RPC escalable `get_store_advanced_insights` en InsForge, 42/42 tests pasando, cero archivos > 300 líneas).
- **Barra Sticky, Secciones Desplegables, Heatmap Diario 30d y Forense Mejorado (v0.5.6):** **Completada** (versión `0.5.6`, barra `PeriodFilterBar` fija/sticky en scroll con backdrop-blur, acordeón `[Ocultar / Ver]` en las 4 secciones analíticas con micro-resumen, perspectiva de calendario diario 30 días en el mapa de calor con badge de día pico e intensidad, auditoría forense con modal `max-w-4xl`, orden abierta integrada en cluster con badge `[Actual]`, pastilla `PENDING` en amarillo/ámbar, método de pago visible en cada intento del cluster y desglose interactivo de direcciones múltiples en el vector de envío, 42/42 tests pasando, cero archivos > 300 líneas).
- **Selector de Periodos Avanzado con Calendario Dual-Month y Ajuste de Dispositivos (v0.5.7):** **Completada** (versión `0.5.7`, reemplazo de inputs de fecha nativos por calendario visual interactivo dual de dos meses con selección de rango por hover y extremos redondeados `DateRangeCalendar`, barra lateral con atajos y meses recientes `PeriodDialogSidebar`, línea de resolución activa con cómputo de días y restablecimiento directo; corrección de `device_type` en RPC `get_store_advanced_insights` para no forzar `NULL` a `desktop` y fallback retroactivo a `$order->get_customer_user_agent()` en el feed del plugin WooCommerce, 48/48 tests nativos pasando, cero archivos > 300 líneas).
- **Suite Analítica Temporal "Cuándo Vendemos" (v0.5.8):** **Completada** (versión `0.5.8`, transformación del mapa de calor en suite de temporización completa con 5 perspectivas: `Resumen` unificado con barras 24h, 5 franjas horarias y totales por día, `Semanas` naturales de lunes a domingo con variación porcentual delta, `Franjas horarias` con cadencia/hora y matriz 7x5 de efectividad por día, `Patrón 24h` y `Calendario` diario. Caja de conclusiones ejecutivas `.read` con recomendaciones comerciales accionables, pastilla de pico máximo y 4 mini KPIs en resumen, 50/50 tests nativos pasando, cero archivos > 300 líneas).
- **Selector de Periodos Ultra-Compacto (v0.5.9):** **Completada** (versión `0.5.9`, barra principal compactada con `[Este mes] [Mes ant.] [30 días]` y botón icono `[ 📅 ]` sin texto; modal reestructurado con Atajos `Histórico`, `Este año`, `Este trimestre`, fila de días `7d - 30d - 90d`, fila de trimestres `1T 2T 3T 4T` y cuadrícula de 12 meses `Ene` a `Dic` con navegador de año `‹ 2026 ›`, 52/52 tests nativos pasando, cero archivos > 300 líneas).
- **Suite Completa de Pasarelas de Pago (v0.5.10):** **Completada** (versión `0.5.10`, adaptación integral de `Pasarelas de pago.html` a datos reales: Bento cards de cabecera `¿Dónde se queda el dinero?` con barra horizontal apilada y lista de fugas de capital, `Embudo global` tricolor con comparativa por cada 100 € intentados, tarjetas con badges inteligentes automáticos `Muestra pequeña`, `Aprobación crítica`, `Muchos pendientes` y `Tasa sin configurar`, alerta roja `.hot` en pasarelas críticas, tabla detallada con ordenación interactiva, 5 KPIs superiores, recomendación ejecutiva dinámica y botón icono de ojo `Eye`/`EyeOff` en Pasarelas e Inteligencia de Pedidos, 54/54 tests nativos pasando, cero archivos > 300 líneas).
- **Auditoría y Validación de Coherencia en Rendimiento + Persistencia UI (v0.5.11):** **Completada** (versión `0.5.11`, auditoría matemática integral de Rendimiento, simplificación minimalista de cabeceras en todas las secciones, pestañas solo-icono en Inteligencia de Pedidos y persistencia de UI con hook `usePersistentState` en localStorage para recordar acordeones, ojos de recomendación y vistas seleccionadas sin reseteos al refrescar; 54/54 tests pasando, build producción limpio).
- **Corrección de Permisos en Gastos, Desplegable Inteligente y Edición de Facturas (v0.5.12):** **Completada** (versión `0.5.12`, migración `20261119165855_fix-channel-expenses-grant.sql` con `GRANT UPDATE` a `authenticated` para desbloquear upsert de `channel_expenses`; desplegable `<select>` agrupado por marketplaces y canales detectados de tienda; botón de edición directa con lápiz `Pencil` en facturas; modularización con `ExpenseForm.tsx`, 54/54 tests pasando, build limpio).
- **Atribución Multicanal Inteligente y Matriz de Recorrido (v0.5.13):** **Completada** (versión `0.5.13`, roles comerciales `Origina`/`Cierra`/`Neutral`/`Pocos datos`, barras comparativas duales First vs Last con aportación neta, detección de bucle de financieras en `Referral`, matriz de Customer Journey First $\to$ Last vía RPC `get_store_kpi_bundle` en migración `20261120085804_kpi-bundle-cross-flow.sql`, recomendación estratégica ejecutiva con toggle de ojo `Eye`, 59/59 tests nativos pasando, cero archivos > 300 líneas).
- **Desglose Jerárquico de Atribución con Sub-detalles y Forense Directo por Order ID (v0.5.14):** **Completada** (versión `0.5.14`, desglose jerárquico expandible con chevron en tarjetas visuales y tabla detallada, agrupación de sub-fuentes con pedidos y facturación, pastillas clicables `[#woo_order_id]` con apertura instantánea de modal forense `OrderForensicDialog`, API `/api/orders/[id]/forensics` adaptada para resolver pedidos por UUID o por ID nativo de WooCommerce, migración `20261120111034_kpi-bundle-platform-details.sql` con agregación JSONB en `get_store_kpi_bundle`, manual técnico `wordpress/README.md` del conector WC v3.0.0; 60/60 tests nativos pasando, build de producción 100% limpio).
- **Captura Nativa de Tokens de Click Reales (`click_id`, `click_id_type`) en Conector WooCommerce v3.1.0 (v0.5.15):** **Completada** (versión `0.5.15`, extracción y sanitización de tokens reales de Google Ads `gclid`, `gbraid`, `wbraid`, Meta `fbclid`, TikTok `ttclid`, Bing `msclkid`; persistencia en sesión WooCommerce `WC()->session` y meta de pedido `_et_click_id` / `_et_click_id_type`; propagación automática en webhooks `conversion_insert` / `conversion_update` y en `/orders-feed`; preparado para sincronización de conversiones offline a Google Ads API / n8n; 61/61 tests pasando, build limpio).
- **Selector de Periodos Responsivo Móvil y Documentación Local Mirakl MMP Seller (v0.5.16):** **Completada** (versión `0.5.16`, scroll vertical con contención `max-h-[92vh] overflow-hidden` y pie fijo `DialogFooter shrink-0` garantizando acceso instantáneo al botón «Aplicar periodo» en móvil; soporte de estado activo `isSelected` en trimestres, meses y atajos con estilo índigo destacado; eliminación del color ámbar de `isCurrent` y sustitución por un punto sutil para no confundir el mes/trimestre actual con la selección; descarga integral de la documentación de Mirakl MMP Seller en `doc_mirakl/` con dataset OpenAPI 3.0 de 15.8 MB, página oficial HTML e indexación completa en Markdown de todas las operaciones de ofertas, productos y pedidos; 61/61 tests pasando, 0 archivos > 300 líneas).
- **Fase 4 — Catálogo Maestro PIM, Sincronización WooCommerce y Gobernanza Modular (v0.6.0):** **Completada** (versión `0.6.0`, migración `20261121131807_phase4-catalog-pim.sql` con `store_modules`, `products`, `product_channel_overrides`, `stock_reservations`, `system_jobs` y RPC `upsert_products_batch`; conector WooCommerce unificado con feed optimizado `wc_product_meta_lookup` y endpoint seguro de actualización atómica con control `X-Sync-Origin` y hashing SHA-256 anti-bucles; vista de catálogo `/catalog` con edición inline reactiva y pull bajo demanda; consola Super Admin en `/admin` con panel de conmutación modular por tienda `StoreModulesManager`; 69/69 tests nativos pasando, cero archivos > 300 líneas, build producción limpio).
- **Desacople Docker y Autosuficiencia de Despliegue en Producción (v0.6.1):** **Completada** (versión `0.6.1`, eliminación de `/app/wordpress` en `Dockerfile` para compatibilidad total con repositorios que ignoran carpetas de desarrollo local; inclusión de plantilla comprimida en `src/lib/stores/connectorTemplate.ts` con fallback local; 69/69 tests pasando, build limpio y push a `origin/main`).
- **Sincronización Progresiva de Catálogo Completo (v0.6.2):** **Completada** (versión `0.6.2`, bucle secuencial asíncrono en `CatalogSection.tsx` con lotes de 200 refs y barra de progreso animada en vivo para procesar catálogos grandes como 4.400+ productos con cero riesgo de timeout; soporte de `startPage`, `maxPages` y `limitPerPage` en `/api/stores/[id]/sync-catalog`; 69/69 tests pasando, build limpio y push a `origin/main`).
- **Fase 5A — Conector Base Mirakl y Piloto PcComponentes (Ofertas, Ingesta y Auto-Aceptación por Stock):** Siguiente fase.
- **Fase 5B — Expansión de Canales Mirakl (MediaMarkt, Carrefour, Worten) y Comparadores (KuantoKusta, Idealo):** Pendiente.
- **Fase 6 — Radar de Conciliación Semántica de Stock y Títulos:** Pendiente.
- **Fase 7 — Centro Unificado de Incidencias y Mensajería:** Pendiente.

---

## 3. Esquema Multi-Tenant Actual (`migrations/20261118130920_multitenant-core.sql` + `20261118141322_scalability-rpcs.sql` + `20261118143750_onboarding-rpcs.sql`)

| Tabla | Propósito | Acceso `anon` | Acceso `authenticated` (RLS) |
| :--- | :--- | :---: | :--- |
| `public.stores` | Tiendas/tenants (`slug`, `name`, `domain`, `currency`, `active`, `custom_commissions`) | Ninguno | `SELECT` si miembro; `UPDATE` (campos seguros + `custom_commissions`) si `owner`/`admin` |
| `public.store_members` | Membresías y roles (`owner`, `admin`, `viewer`) | Ninguno | `SELECT` propio o si `owner`/`admin`; `INSERT`/`UPDATE(role)`/`DELETE` solo `owner` |
| `public.store_integrations` | Secretos por tienda (`woo_base_url`, `woo_feed_secret`, `webhook_secret`, `telegram_chat_id`) | Ninguno | Ninguno (solo `project_admin` vía servidor `createAdminClient`) |
| `public.orders` | Pedidos WooCommerce, atribución First/Last-Touch, pasarelas, identidad antifraude (`customer_city` incluido) y CRM | Ninguno | `SELECT` si miembro; `UPDATE(lead_status, crm_notes)` si `owner`/`admin` |
| `public.channel_expenses` | Gasto mensual por marketplace/canal para CPA/ROAS/MER | Ninguno | `SELECT` si miembro; `INSERT`/`UPDATE`/`DELETE` si `owner`/`admin` |
| `public.store_modules` | Feature flags de módulos por tienda (marketplaces, conciliación, marketing) | Ninguno | `SELECT` si miembro; mutaciones estrictamente Super Admin vía backend |
| `public.products` | Catálogo maestro PIM (SKU, EAN, precios, stock, content_hash anti-bucles) | Ninguno | `SELECT` si miembro; `UPDATE` (precios, stock, estado, textos) si `owner`/`admin` |
| `public.product_channel_overrides` | Overrides independientes por marketplace (título, precio con comisión, safety_stock) | Ninguno | `SELECT` si miembro; `INSERT`/`UPDATE`/`DELETE` si `owner`/`admin` |
| `public.stock_reservations` | Reservas atómicas temporales para prevenir sobreventa | Ninguno | `SELECT` si miembro; mutaciones automáticas de backend |
| `public.system_jobs` | Cola transaccional de tareas asíncronas (`SKIP LOCKED`) | Ninguno | `SELECT` si miembro; mutaciones automáticas de backend |

- **Invariantes de seguridad aplicados:**
- Función `public.has_store_role(p_store_id uuid, p_roles text[])` con `SECURITY DEFINER` y `SET search_path = pg_catalog, public, pg_temp`.
- Trigger `public.prevent_store_id_change()` impide mover filas entre tenants en `store_members`, `orders` y `channel_expenses`.
- Cero políticas `USING (true)`.
- **Escalabilidad SaaS (miles de tiendas):**
  - `public.upsert_orders_batch(uuid, jsonb)` (solo `project_admin`): upsert atómico en 1 roundtrip con preservación de atribución en `conversion_update`.
  - `public.get_store_kpi_bundle(uuid, timestamptz, timestamptz)` (`SECURITY INVOKER` bajo RLS): agregaciones SQL en Postgres (~2 KB), sin límite de 5.000 pedidos.
  - `GET /api/orders`: paginación y filtrado real en servidor (25 filas/página).
- **Onboarding Multitienda y Super Admin (Fase 3 + 3B + Hardening Seguridad, `20261118143750_onboarding-rpcs.sql` + `20261118153624_super-admin-and-invitations.sql` + `20261118163539_security-hardening.sql`):**
  - `public.platform_admins` (cuenta Super Admin verificada en InsForge Auth) y `public.store_invitations` (tokens SHA-256 con caducidad de 7 días y reclamación atómica `claim_store_invitation`).
  - Trigger `prevent_last_owner_removal` en `store_members`, revocado `UPDATE (active)` en `stores` para `authenticated`, RPC parametrizado `find_order_forensic_candidates` bajo RLS y `upsert_orders_batch` endurecido contra regresión de estado/atribución.
  - Auto-registro `/signup` desactivado por defecto (`ALLOW_PUBLIC_SIGNUP=false`) y `POST /api/stores` restringido a Super Admin cuando está desactivado.

---

## 4. Decisiones Técnicas Cerradas

1. **App Next.js en raíz (`src/`):** Se eliminó la subcarpeta anidada `dashboard/` para simplificar `npm run check`, imports y despliegue.
2. **Ingesta WooCommerce en 2 etapas sin retrabajo:** Cada tienda instala un snippet ligero de WordPress que inicialmente envía a n8n (que reenvía a `POST /api/ingest/orders` con secreto por tienda y resolución por `client_slug`). Más adelante el snippet podrá apuntar directamente a `/api/ingest/orders` cambiando una sola URL.
3. **Preservación de atribución en `conversion_update`:** Validado con payload real (`json webhook.txt`): en cambios de estado, PHP envía `revenue` como string (`"135"`) y omite `first_platform`/`last_platform`/UTMs. El endpoint de Fase 1 usará `z.coerce.number()` y merge parcial para nunca sobrescribir atribución ni `lead_status`.
4. **Tests nativos sin frameworks pesados:** `npm run test:core` usa `node --test` nativo de Node 24 sobre TypeScript directo (Ponytail).
5. **Estados de compra cobrada:** Confirmado por el usuario — `processing` y `completed` cuentan como venta cobrada/cerrada (el resto: `pending`, `on-hold`, `failed`, `cancelled`, `refunded` quedan fuera de facturación cobrada).
6. **Remoto Git (`origin`):** Confirmado mantener el mismo remoto (`https://github.com/Ldomc/endtropia-ppc-suite.git`).
7. **Stack UI & Guías activas:** `@astryxdesign/core` + `@astryxdesign/theme-neutral` (Meta Astryx sobre React 19), `GoogleChrome/modern-web-guidance` y `/vercel-react-best-practices`.
8. **Reglas de Centinela Antifraude (Fase 2, aprobadas):** Conserva las 5 señales de matching y 4 reglas del radar de la app anterior más 2 mejoras obligatorias: (a) Multi-Identidad evalúa tanto **teléfono** como **IP pública**, y (b) ráfagas rápidas ($\min \Delta t < 60\text{s}$ en `>= 3` intentos) penalizan el Trust Score y elevan el riesgo aunque coincidan DNI y nombre. Especificación completa en `DESARROLLO_POR_FASES.md`.
9. **Modelo de costes por canal (`src/lib/metrics/commissions.ts`):**
   - **CPC (`billingModel: "cpc"`):** **Idealo** (`0,31 €/clic`), facturado mensualmente en `channel_expenses` para calcular CPA First/Last-Touch, ROAS y MER.
   - **Comisión incluida en precio (`billingModel: "commission_in_price"`):** plataformas Mirakl (**PcComponentes**, **MediaMarkt**, etc.) y **KuantoKusta** incorporan su `%` en el precio de venta del canal (Fases 4–5) y **no** añaden gasto extra al cálculo de CPA.
   - **Tabla oficial KuantoKusta (desde 01/02/2025, `comisiones/tabela-comissoes-kuantokusta.pdf`):** mínimo `0,70 €`/producto (+ IVA sobre precio+portes), `+1%` BNPL (Floa/Klarna), Smartphones/Informática/Electrónica `7%` MKP / `4,5%` DUO, Consolas/Reacondicionados `9%` MKP / `5,5%` DUO, Accesorios Tech `11%` MKP / `6,5%` DUO, Otros `13%` MKP / `7,5%` DUO.
10. **Arquitectura de Espacios (Rendimiento vs Operaciones, v0.5.1):** Separación en 2 vistas según intención de uso sin fragmentar en pestañas innecesarias: `/` para Dirección/Finanzas (KPIs, Pasarelas y Financiación directamente bajo KPIs, Atribución First/Last Touch y P&L Multicanal con aviso hacia Operaciones) y `/operations` para el equipo operativo (Centinela Radar, Rescate Comercial, Tabla de pedidos interactiva con 1-click WhatsApp y dossiers forenses). Incorporación de `WebhookHealthBadge` en navbar para confirmar visualmente el estado del flujo de pedidos.
11. **Soporte Dual de Tema (Light & Dark, v0.5.2):** Implementación nativa de `next-themes` con variables CSS en `:root` (Light Mode slate-50/card blanco) y `.dark` (Dark Mode Obsidian Dark). Todas las primitivas de `src/components/ui/` y secciones principales utilizan tokens semánticos universales (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`). Selector interactivo Sol/Luna/Sistema en la cabecera de `AppShell`.
12. **Navbar Marca Blanca & Viewport Inmediato (v0.5.3):** El selector de tienda `StoreSwitcher` ocupa la cabecera superior izquierda como marca principal. Se eliminó el gran bloque estático de título en `/` y `/operations` y el banner de rescate en Rendimiento para que los 4 KPIs superiores entren en el primer pantallazo sin scroll. `WebhookHealthBadge` se movió a Ajustes (`/stores`) donde se gestionan las claves de WooCommerce.
13. **Comisiones de Pasarela Negociadas por Tienda (CRUD en BD, v0.5.3):** Las comisiones de pasarela se calculan dinámicamente: si la tienda tiene tasas guardadas en `stores.custom_commissions` (% variable y tarifa fija en € por pedido), se aplican prioritariamente; si no, se usan las tasas de referencia del diccionario por defecto. Los propietarios y administradores pueden añadir, editar y restablecer tasas desde `/stores`.
14. **Gasto Mensual por Canal y Desbloqueo de P&L:** Los costes de marketing/marketplaces se registran a nivel mensual (`period_month`, `period_year`). Cuando el gasto de un canal es 0 €, CPA y ROAS no se inventan (se muestran vacíos "—"). Se añadió un banner didáctico para aclarar que al pulsar "+ Registrar gasto" se desbloquean los cálculos financieros.
15. **Normalización de Atribución en Pausa:** A petición expresa del usuario ("déjalo como está por ahora"), no se modifica el mapeo entre "Orgánico / Directo" y "Google Orgánico" en esta etapa.
16. **Bento Cards de Pasarelas, Fechas Avanzadas y Trust Score en Operaciones (v0.5.4):** Desacople de pasarelas wallets/fintech para que `payment_method` con slugs como `googlepayredirecredsys` se resuelvan adecuadamente como Google Pay y se priorice `payment_method_title`. Visualización dual en `GatewayCardGrid` con barras bicolores y toggle de vista. Selector de periodos interactivo en `PeriodFilterBar` con meses cerrados y fechas personalizadas ISO. En la tabla de pedidos, reemplazo de la columna `FIRST → LAST` por `TRUST SCORE` con cálculo reactivo semántico (Verde 100/90%, Ámbar 60-75%, Rojo 15-35%).
17. **Tipo de Dispositivo y Metadatos JSONB en Pedidos:** Migración `20261118215619_add-order-custom-fields.sql` aplicada en InsForge: columna `custom_fields jsonb NOT NULL DEFAULT '{}'::jsonb` con índice GIN en `public.orders`. Conector de WooCommerce actualizado para persistir `_et_device_type` en el meta del pedido y exponerlo en `/orders-feed` para sincronización histórica.
18. **Islas de Analítica Avanzada y Comparativa MoM/YoY (v0.5.5):** Agregación en base de datos Postgres mediante RPC `get_store_advanced_insights` que agrupa en un único roundtrip ligero (<2 KB) mapa de calor de día x hora, top ciudades compradoras y distribución por dispositivo. Comparativa con ventana previa ejecutada en paralelo vía `get_store_kpi_bundle`, alimentando las insignias de crecimiento en `KpiSummaryCards` (% variación en Facturación, AOV y Pedidos; pp en Tasa de Cierre). Componente contenedor `AdvancedInsightsSection` con pestañas pastilla para conmutar perspectivas sin scroll infinito ni saturación visual.
19. **Atribución First-Touch vs Last-Touch y Desglose Jerárquico (v0.5.14):**
    - **`En Entradas` (First-Touch / Captación):** Mide el canal y sub-fuente por donde el usuario conoció la tienda por primera vez (el primer punto de contacto histórico registrado en su navegador, hace días o semanas). Identifica los motores de descubrimiento y atracción inicial.
    - **`En Compras` (Last-Touch / Cierre):** Mide el canal y sub-fuente por donde el usuario volvió a entrar en el momento exacto en que pagó y cerró el pedido. Identifica los canales convertidores y puntos de retorno técnicos (ej. vuelta desde pasarelas Redsys, SeQura o apps de pago).
    - **Sub-panel expandible (`AttributionDetailDrilldown.tsx`):** Despliega las sub-fuentes agrupadas con pedidos y facturación, pastillas `#woo_order_id` con acceso en 1 clic a la auditoría forense (`OrderForensicDialog`), y botón interactivo `+N más` para mostrar el 100% de los pedidos de cada sub-fuente.
    - **Persistencia en Conector WooCommerce:** Guardado obligatorio de `_et_first_detail` y `_et_last_detail` en el meta del pedido (`update_meta_data`) y exportación en `/orders-feed`.
20. **Catálogo Maestro PIM, Sincronización WooCommerce y Módulos Super Admin (Fase 4, v0.6.0):**
    - **Catálogo Maestro PIM:** `public.products` actúa como fuente central de verdad con identificadores `woo_product_id`, `sku`, `ean`, descripción, precios, stock real e índice condicional seguro para tiendas con SKUs no asignados (`WC-${woo_product_id}`).
    - **Overrides Independientes por Canal:** `public.product_channel_overrides` listo para guardar variaciones por marketplace (título custom, precio recalculado, stock de seguridad `safety_stock`, estado de publicación).
    - **Prevención de Bucles de Sync:** Hash determinista SHA-256 (`content_hash`) y cabecera `X-Sync-Origin: hub` en llamadas al endpoint `/product-update` del conector para que WooCommerce no dispare webhooks de retorno.
    - **Gobernanza Modular de Capacidades:** `public.store_modules` con control exclusivo para el Super Admin en `/admin` mediante `StoreModulesManager.tsx` (conmutación independiente de canales Mirakl, comparadores, conciliación y automatizaciones).
    - **Arquitectura de 2 Plugins en WordPress:** El conector principal (`endtropia-woo-connector.php`) unifica atribución, pedidos y catálogo rápido (`wc_product_meta_lookup`); el gestor de consentimiento y píxeles (`endtropia-consent-manager.php`) se mantiene como módulo opcional de frontend.

---

## 5. Inventario de Tiendas Configuradas

| Tienda | Slug | UUID (InsForge) | Moneda | Integración |
| :--- | :--- | :--- | :---: | :--- |
| **Movilines** | `movilines` | `098a2cf4-ca73-4bc1-b25d-71b62b9ecf66` | `EUR` | `webhook_secret` generado; falta `woo_base_url` y `woo_feed_secret` |
| **Zomvy** | `zomvy` | `cf2feb09-b136-47c9-b753-3f07325766ed` | `EUR` | `webhook_secret` generado; falta `woo_base_url` y `woo_feed_secret` |

*Pendiente asignar usuarios reales en `store_members` (`owner`/`admin`/`viewer`) cuando se creen sus cuentas en InsForge Auth.*

---

## 6. Preguntas Abiertas

1. **Acceso de usuarios y credenciales de feeds para Movilines y Zomvy:** Necesitamos los emails de los usuarios iniciales para vincularlos a `store_members` y las URLs/secretos de feed WooCommerce (`woo_base_url`, `woo_feed_secret`) si se desea usar el botón de backfill `Sync WooCommerce`.
2. **Comisiones Mirakl para pricing en Fase 5:** Idealo (`0,31 €/clic`) y KuantoKusta (`tabela-comissoes-kuantokusta.pdf`) ya están cargados en `src/lib/metrics/commissions.ts`. Quedan pendientes los `%` por categoría de PcComponentes y MediaMarkt para el calculador de precio por canal en Fase 5.
3. **Verificación de email en InsForge Auth:** Confirmar si mantener `Email Verification: Yes (code)` para cuentas creadas a clientes o gestionarlo desde panel admin en Fase 3.
4. **Advisor de InsForge (2 avisos estructurales esperados):** Confirmar si dejar visibles o suprimir `rls-no-policy` en `store_integrations` y `dangerous-function` en `has_store_role`.
5. **Renderizado de First/Last Touch en WP Admin:** Dejado apuntado para más adelante según indicación del usuario. Cuando se reactive, incorporar el metabox visual en la ficha de pedido (`woocommerce_admin_order_data_after_billing_address` / `add_meta_box`) y la columna `📊 Origen` en el listado de pedidos compatible con HPOS (`wc-orders`).
