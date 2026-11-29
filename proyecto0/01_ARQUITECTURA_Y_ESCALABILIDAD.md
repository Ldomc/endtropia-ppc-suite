# Arquitectura y Escalabilidad (Objetivo: 100s–1.000s de Tiendas)

## 1. Por Qué el Diseño Debe Cambiar para 1.000+ Tiendas

| Cuello de botella en v1 | Solución obligatoria desde Fase 0 en v2 |
| :--- | :--- |
| Caché `Map` en memoria de Node.js | **Redis / Valkey** compartido entre réplicas (TTL corto + invalidación por `store_id` al ingestar pedidos/productos). |
| Consultas agregadas en vivo sobre millones de filas en `orders` | Tabla **`store_daily_kpis`** (materializada por webhook/cron/trigger) + índices compuestos `(store_id, created_at DESC, status)`. El dashboard lee 30 filas/mes, no 50.000 pedidos. |
| Sincronizaciones pesadas dentro de Route Handlers HTTP (timeouts 60s) | Cola asíncrona **`system_jobs`** (worker dedicado con `FOR UPDATE SKIP LOCKED` o BullMQ/Redis), con **rate-limiter por `(channel_key, store_id)`** para respetar cuotas de Mirakl/Shein/Temu. |
| Paginación `OFFSET` en catálogos grandes | **Keyset / Cursor pagination** (`WHERE (updated_at, id) < (...)`) estable y `O(1)` incluso en la página 500. |
| Conexiones directas sin límite a Postgres | **`pgbouncer`** en modo transaction pooling delante de PostgreSQL 16. |
| Errores de canal pisándose en `products.last_sync_error` | Estado y error **por `(product_id, channel_key)`** en `product_channel_states` (nunca una columna global). |

---

## 2. Mapa de Islas 100% Independientes

Ninguna isla de negocio importa de otra isla de negocio. La comunicación cruzada ocurre solo vía **contratos en `shared/`** o **tablas/eventos en BD**.

```text
src/
├── core/                      # Infraestructura SaaS (no negocio)
│   ├── db/                    # Pool Postgres + RLS por transacción + cursor helpers
│   ├── auth/                  # Sesiones SSR httpOnly + RBAC + SuperAdmin guard
│   ├── modules/               # Registro de capacidades + feature flags (store_modules)
│   └── jobs/                  # Encolador + worker desacoplado con retries y backoff
├── domains/                   # Islas funcionales aisladas (1 isla = 1 dominio)
│   ├── metrics/               # Rendimiento, P&L, atribución y store_daily_kpis
│   ├── fraud/                 # Operaciones, Trust Score, clustering y CRM rescate
│   ├── catalog/               # Catálogo Maestro PIM + WooCommerce connector
│   ├── orders/                # Motor unificado de pedidos, devoluciones e incidencias
│   └── stores/                # Onboarding, miembros, credenciales cifradas
└── marketplaces/
    ├── shared/                # Única base compartida (pricing, EAN, categorías, stock neto, tipos)
    ├── mirakl/                # 1 motor único Mirakl + presets/<canal>.ts (solo datos declarativos)
    │   └── presets/           # pccomponentes.ts, mediamarkt.ts, carrefour.ts, ...
    ├── feeds/                 # Motor único XML/JSONL (Idealo, KuantoKusta, Google, Meta, OpenAI)
    └── channels/              # 1 carpeta por API propia (backmarket/, wallapop/, shein/, temu/)
```

### Regla de Personalización en Mirakl (Sin Duplicar Motor)
- **Motor único (`mirakl/`):** maneja `OF01/OF02/OF03` (ofertas), `OF61/AF01` (autodescubrimiento), `OR11/OR21` (pedidos), devoluciones e incidencias (`M07`).
- **Base URL rellenable:** cada tienda/canal guarda su `base_url` (validada anti-SSRF HTTPS) y `api_key` cifrada; así el mismo motor sirve también para generar **deep-links** a contabilidad y ratings del seller en Mirakl.
- **Presets (`mirakl/presets/<canal>.ts`):** solo exportan metadatos declarativos (perfil CSV, estados oficiales de respaldo si no se ha ejecutado `OF61`, prioridad de EAN). Cero lógica imperativa duplicada.

---

## 2B. Contratos Externos Inmutables (Compatibilidad con Plugin WooCommerce v3.6.1 y Crons)

Para que el plugin PHP ya instalado en tiendas funcione sin cambios, `proyecto0` **mantiene exactos** estos endpoints y variables de entorno:
- **Ingesta WooCommerce:** `POST /api/ingest/orders`, `POST /api/ingest/products`, y respuesta `POST /wp-json/endtropia/v1/order-create`.
- **Capability URLs & Tracking:** `GET /api/feeds/{idealo,kuantokusta,catalog/[channel]}/[feedFile]` (`hash32` + `timingSafeEqual`) y `GET /c/idealo/[storeSlug]/[productId]`.
- **Crons:** `POST /api/cron/sync-marketplaces` y `POST /api/cron/process-orders` (`CRON_SECRET`).
- **Despliegue Docker/Portainer:** `next.config.mjs` con `output: "standalone"`, `Dockerfile`, `docker-compose.yml` (servicios `app` + `worker` + `redis` + `pgbouncer`) y variables de `_ref/.env.example` (`DATABASE_URL`, `AUTH_SESSION_SECRET`, `REDIS_URL`, `COOKIE_SECURE`, `CRON_SECRET`, `TELEGRAM_BOT_TOKEN`, `ALLOW_PUBLIC_SIGNUP`).

---

## 3. Plantilla `AGENTS.md` (Para el Nuevo Repo)

```markdown
# AGENTS.md
1. Antes de editar, lee: AGENTS.md -> MEMORY.md -> graphify-out/GRAPH_REPORT.md -> README.md de la isla.
2. Ejecuta SOLO la Fase/Isla pedida. Prohibido modificar islas ajenas sin permiso explícito.
3. Límite modular: <= 300 líneas por archivo en src/. Cero `any`. Zod en toda frontera API/webhook.
4. Aislamiento: las islas en domains/ y marketplaces/channels/ no se importan entre sí; usan marketplaces/shared/ o core/.
5. Seguridad: RLS estricto en todas las tablas; secretos solo en tabla aislada sin acceso cliente; cero tokens en Git.
6. Cierre obligatorio: `npm run check` (0) + tests `node --test` + actualizar README.md (<= 50 líneas), MEMORY.md, CHANGELOG.md y `graphify update .`.
```

## 4. Plantilla `MEMORY.md` (Siempre ≤ 80 Líneas)

```markdown
# MEMORY.md — Estado Ejecutivo
- **Stack:** Next.js App Router + PostgreSQL 16 (pgbouncer) + Redis + Worker `system_jobs`.
- **Fases completadas:** [lista corta]
- **Invariantes cerrados:**
  1. Fórmulas de precio neto (`PVP / (1 - pct/100)`) centralizadas en `marketplaces/shared/pricing.ts`.
  2. `store_modules` controla visibilidad en `/marketplaces` y acceso en APIs (fail-closed).
  3. Toda sincronización pesada corre en worker `system_jobs`, nunca en request web.
- **Bloqueos / Preguntas abiertas:** [máximo 5 puntos]
```
