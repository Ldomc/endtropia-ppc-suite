# Prompts por Fases para Antigravity IDE (Estrategia "Port & Harden")

Usa **1 chat nuevo por cada fase**. Espera a `npm run check`, revisa y haz `git push` antes de abrir el chat siguiente.
En Fases 1–6, la IA lee la lógica pura ya validada desde `_ref/lib/` (copiada el Día 1 según `00_GUIA_OPERATIVA_CHATS.md`) y la adapta a la nueva arquitectura escalable + nueva UI. Al terminar Fase 6, se borra `_ref/`.

---

## Fase 0 — Cimientos SaaS, Escalabilidad y Contratos *(Desde 0)*

```text
Ejecuta SOLO la Fase 0 (Cimientos). Lee AGENTS.md, proyecto0/01_ARQUITECTURA_Y_ESCALABILIDAD.md y proyecto0/04_MODELO_DATOS_POSTGRES.md.
Objetivo:
1. Inicializar Next.js App Router (TypeScript strict, noUncheckedIndexedAccess, 0 any), Tailwind CSS, Zod, `node --test`, y cliente PostgreSQL 16 preparado para pgbouncer (`src/core/db/`).
2. Tomando `_ref/migrations/00000000000000_postgres16-bootstrap.sql`, `20261118130920_multitenant-core.sql` y `20261118153624_super-admin-and-invitations.sql` como referencia, crear la migración SQL base limpia con esquema `auth` (`users`, `sessions`), `stores`, `store_members`, `platform_admins`, `store_modules`, `store_integrations` (REVOKE ALL), `system_jobs` (cola con `FOR UPDATE SKIP LOCKED`) y RLS estricto con `has_store_role()`.
3. Portar y endurecer la base auth/seguridad desde `_ref/lib/auth/*` (hashing scrypt, sesiones httpOnly, guards CSRF/SSRF, `/login`, `/signup`, `/invite/[token]`, `src/middleware.ts`), tipos `_ref/types/*` + añadir capa de caché distribuida Redis (con fallback limpio en dev local).
4. Preparar `next.config.mjs` (`output: "standalone"`), `Dockerfile`, `docker-compose.yml` (`app` + `worker` + `redis`) y `.env.example` desde `_ref/`. Excluir `_ref` en `tsconfig.json` y `.graphifyignore`. Crear `AGENTS.md`, `MEMORY.md`, `CHANGELOG.md`, `src/core/*/README.md` (<= 50 líneas) y grafo inicial `graphify`.
Al terminar: `npm run check` en verde y detenerse sin avanzar a Fase 1.
```

---

## Fase 1 — Super Admin SaaS (`/admin`) y Onboarding *(Port + UI nueva)*

```text
Ejecuta SOLO la Fase 1 (`/admin` y Onboarding). Lee AGENTS.md, MEMORY.md y proyecto0/02_UX_Y_PRODUCTO.md.
Objetivo:
1. Portar `_ref/lib/modules/` y `_ref/lib/stores/` usando el conector `wordpress/endtropia-woo-connector.php` intacto hacia `src/core/modules/` y `src/domains/stores/`.
2. Construir `/admin` exclusivo para `platform_admins`: selector de tienda, buscador, filtros por categoría (`Base`, `Marketplaces`, `Feeds & Marketing`, `Operaciones`) y contadores; módulos no implementados en gris / "Próximamente" (bloqueados también en API con HTTP 400).
3. Construir `/stores` (Ajustes de Tienda: integración WooCommerce, descarga de plugin configurado, Telegram, comisiones por pasarela/canal y gestión de miembros/invitaciones) + test de conexión anti-SSRF.
4. Tests `node --test`, `README.md` local, `npm run check`, docs y `graphify update .`. Detenerse.
```

---

## Fase 2 — Isla Rendimiento (`/`) con KPIs Pre-agregados *(Port lógica + UI/BD nuevas)*

```text
Ejecuta SOLO la Fase 2 (Isla Rendimiento `src/domains/metrics/`). Lee AGENTS.md y MEMORY.md.
Objetivo:
1. Crear tablas `orders`, `channel_expenses` y `store_daily_kpis` (pre-agregada para 1.000+ tiendas sin escanear históricos en vivo; invalidación en Redis por `store_id`).
2. Portar lógica pura y tests desde `_ref/lib/metrics/*` y `_ref/lib/ingest/ordersIngest*`, manteniendo la ruta `POST /api/ingest/orders` compatible con el conector WooCommerce (`conversion_update` nunca sobrescribe First/Last Touch ni UTMs).
3. UI `/` limpia (sin textos de relleno, responsive móvil/escritorio): KPIs, atribución, pasarelas, P&L multicanal y CPA/ROAS/MER.
4. Tests `node --test` + README <= 50 líneas + `npm run check` + `graphify update .`. Detenerse.
```

---

## Fase 3 — Isla Operaciones (`/operations`, Antifraude & CRM) *(Port motor + UI nueva)*

```text
Ejecuta SOLO la Fase 3 (Isla Operaciones `src/domains/fraud/`).
Objetivo:
1. Portar íntegramente el motor puro y tests desde `_ref/lib/fraud/*` (clustering multi-identidad teléfono/IP/DNI, ráfagas <60s y Trust Score forense lazy bajo demanda).
2. CRM de rescate en ventana caliente (solo periodo activo) con acciones rápidas WhatsApp/llamada/notas.
3. UI `/operations` limpia desktop + móvil, sin textos superfluos.
4. Tests `node --test` + README <= 50 líneas + `npm run check` + `graphify update .`. Detenerse.
```

---

## Fase 4 — Isla Catálogo Maestro (`/catalog`) + Columna Única `Canales` *(Port PIM + UI/BD nuevas)*

```text
Ejecuta SOLO la Fase 4 (Isla Catálogo `src/domains/catalog/`).
Objetivo:
1. Tablas `products`, `product_channel_states` (estado, precio calculado y `last_sync_error` aislados por `(product_id, channel_key)`) y `stock_reservations`.
2. Portar hashing SHA-256 anti-bucles, mappers y tests desde `_ref/lib/catalog/*` y `_ref/lib/ingest/productsIngest*`, manteniendo `POST /api/ingest/products` compatible con el plugin WooCommerce y ejecutando pulls vía worker `system_jobs` + paginación por cursor.
3. UI `/catalog`: tabla ligera con **1 columna `Canales`** (pills solo de canales contratados por la tienda + filtro rápido por canal/error) y Drawer lateral para overrides por canal.
4. Tests `node --test` + README <= 50 líneas + `npm run check` + `graphify update .`. Detenerse.
```

---

## Fase 5A — Base Compartida (`marketplaces/shared/`) y Motor Único Mirakl *(Port + Presets)*

```text
Ejecuta SOLO la Fase 5A (`src/marketplaces/shared/` + `src/marketplaces/mirakl/`).
Objetivo:
1. Portar `_ref/lib/marketplaces/shared/` (`pricing.ts`, `eanWaterfall.ts`, `categoryTree.ts`, `offerHelpers.ts`) y sus tests.
2. Portar el motor único Mirakl (`OF01/OF02/OF03/OF61/AF01` y perfiles `standard`, `mediamarkt`, `es_fiscal`) con URL base rellenable anti-SSRF por canal/tienda, cola `system_jobs` con rate-limit por canal, presets declarativos en `mirakl/presets/` (PcComponentes, MediaMarkt, Carrefour, PhoneHouse, etc.) y deep-links directos a Contabilidad (`shop-billing-cycles`, `accounting-documents`, `transaction`), `ratings` y `MCM`.
3. Hub `/marketplaces`: "Tus canales" (solo habilitados en `/admin`) + "Amplía tus canales" (solicitud de activación + filtro por familia).
4. Tests `node --test` + READMEs <= 50 líneas + `npm run check` + `graphify update .`. Detenerse.
```

---

## Fase 5B — Motor de Feeds XML/JSONL (Idealo, KuantoKusta, Google, Meta, OpenAI) *(Port)*

```text
Ejecuta SOLO la Fase 5B (`src/marketplaces/feeds/`). Reutiliza `marketplaces/shared/` sin tocar `mirakl/`.
Objetivo:
1. Portar lógica pura y tests desde `_ref/lib/marketplaces/{idealo,kuantokusta,catalogFeeds}/*` + Capability URLs `hash32` con `timingSafeEqual` + Click Tracker `HTTP 307` no bloqueante y auditoría CPC.
2. Integrar estado de exportación/errores en `product_channel_states` para que aparezcan en la columna `Canales` de `/catalog`.
3. Tests `node --test` + README <= 50 líneas + `npm run check` + `graphify update .`. Detenerse.
```

---

## Fase 5C — Canales de API Propia (1 Isla = 1 Chat)

- **Para `backmarket`:** portar `_ref/lib/marketplaces/backmarket/*` + tests, encolando `POST /ws/listings` y polling `/ws/tasks/{id}` en `system_jobs`.
- **Para `wallapop` / `shein` / `temu` / `amazon`:** construir desde 0 apoyándose en `doc_<canal>/`, `flujos/` y `marketplaces/shared/`:

```text
Ejecuta SOLO la isla `src/marketplaces/channels/<CANAL>/` apoyándote en `doc_<canal>/`, `flujos/` y `marketplaces/shared/`.
Objetivo:
1. Adaptador aislado (ofertas, precios netos vía `shared/pricing.ts`, polling asíncrono por worker `system_jobs` y adaptador de pedidos).
2. Credenciales aisladas en `store_marketplace_credentials`, `enabled = false` por defecto en `store_modules`.
3. Workspace UI + actualización de `product_channel_states` + tests `node --test` + README <= 50 líneas + `npm run check` + `graphify update .`.
```

---

## Fase 6 — Centro Unificado de Pedidos, Devoluciones, Incidencias y Conciliación (`/orders`) *(Port + Expansión)*

```text
Ejecuta SOLO la Fase 6 (`src/domains/orders/`).
Objetivo:
1. Portar `_ref/lib/marketplaces/orders/*` y `_ref/lib/reconciliation/*` + tests (reserva atómica `FOR UPDATE`, rollback, rechazo siempre manual si falta stock, inyección idempotente a WooCommerce, y radar semántico de stock/títulos).
2. Unificar en `/orders` 4 pestañas para todos los canales activos: Pedidos, Devoluciones, Incidencias/Mensajes (`M07` Mirakl + APIs propias) y Reservas/Conciliación.
3. Tests `node --test` + README <= 50 líneas + `npm run check` + `graphify update .`. Al confirmar todo en verde, borrar `_ref/`. Detenerse.
```
