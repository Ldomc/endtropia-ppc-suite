# AGENTS.md — Endtropia Hub

Instrucciones obligatorias para cualquier agente que trabaje en este repositorio.

## 1. Orden Obligatorio al Iniciar Cualquier Sesión

Antes de escribir código, leer en este orden exacto:
1. `AGENTS.md` (reglas de arquitectura, seguridad y flujo)
2. `MEMORY.md` (estado actual, decisiones tomadas y preguntas abiertas)
3. `CHANGELOG.md` (historial de cambios por fase)
4. `graphify-out/GRAPH_REPORT.md` + consultar dependencias con `graphify query "<consulta>"`
5. `DESARROLLO_POR_FASES.md` — **ejecutar SOLO la Fase/Isla solicitada. Nunca avanzar a la siguiente.**
6. El contrato local `src/lib/<isla>/README.md` de la isla en la que vas a trabajar (si existe).

Si algún requisito del documento es ambiguo, anotarlo en `MEMORY.md` (sección *Preguntas abiertas*) y preguntar al usuario; nunca inventar reglas de negocio.

---

## 2. Qué es Endtropia Hub

Plataforma SaaS **multitienda** (actualmente 2 tiendas iniciales, diseñada para onboarding rápido de nuevas tiendas) sobre **Next.js App Router + InsForge**, enfocada en:
- **KPIs de pedidos WooCommerce**, atribución y cierre por plataforma (First-Touch / Last-Touch), pasarelas de pago y registro de gasto por marketplace para calcular **CPA / ROAS / MER**.
- **Centinela antifraude y rescate comercial** (clustering de identidad, Trust Score, CRM de recuperación).
- **Gestión de catálogo de productos** (stock, descripción, estado, precio) y sincronización con **WooCommerce y marketplaces** (PcComponentes, MediaMarkt, Idealo, KuantoKusta, etc.).

**Fuera de alcance permanente:** Cero Google Ads (ni API, ni GAQL, ni campañas, ni keywords, ni PMax). Cero Supabase.

---

## 3. Estándares de Ingeniería (Ponytail + Seguridad + Modularidad)

- **Ponytail activo siempre:** YAGNI estricto, estándar/nativo antes que dependencias, una línea antes que cincuenta, cero parches para "que funcione". Cualquier simplificación deliberada con techo conocido lleva comentario `// ponytail: <techo y ruta de mejora>`.
- **Límite modular:** **≤ 300 líneas por archivo** en `src/`. Si un módulo se acerca a 300 líneas, dividir por responsabilidad cohesiva (nunca por fragmentación artificial).
- **TypeScript estricto:** `strict: true`, `noUncheckedIndexedAccess: true`, cero `any`.
- **Tailwind CSS 3.4 bloqueado:** No actualizar a Tailwind v4.
- **UI & Frontend moderno:** Consultar `modern-web-guidance` antes de construir patrones HTML/CSS/DOM, aplicar `/vercel-react-best-practices` (cero waterfalls, `Promise.all`, bundle ligero) y aprovechar `@astryxdesign/core` + `@astryxdesign/theme-neutral` (skill `astryx`) cuando aporte componentes accesibles listos sin inflar código.
- **Validación en fronteras:** Todo input de Route Handler, Server Action o webhook validado con **Zod** (`z.coerce` donde PHP pueda enviar números como string).
- **Tests mínimos obligatorios (Ponytail):** Toda lógica no trivial (métricas, CPA, antifraude, normalización, seguridad/redirects) deja un test nativo ejecutable con `node --test` (sin frameworks pesados).

---

## 4. PostgreSQL 16 Self-Hosted, Multi-Tenant y RLS

- **Infraestructura / BD:** PostgreSQL 16 self-hosted (`hub-endtropia-db`) conectado vía `DATABASE_URL` (`pg`). Las migraciones SQL viven en `migrations/<timestamp>_<kebab-name>.sql` y se aplican de forma idempotente con `npm run db:migrate` (`scripts/db-migrate.mjs`, tabla `public._schema_migrations`); nunca usar `BEGIN`/`COMMIT` dentro de los `.sql`.
- **Runtime Next.js y Auth:**
  - Autenticación SSR propia (`src/lib/auth/password.ts` + `session.ts`) con hashing `scrypt` (`crypto.scryptSync` + `timingSafeEqual`) y sesiones opacas SHA-256 en `auth.sessions` mediante cookie `et_session` siempre `httpOnly` en servidor.
  - Acceso a datos vía `src/lib/db/` (`createDatabaseClient`, compatibilidad `{ data, error, count }`): cada consulta de usuario ejecuta `BEGIN; SET LOCAL ROLE authenticated; SELECT set_config('app.current_user_id', ..., true); ... COMMIT`.
  - Operaciones privilegiadas (webhooks de ingesta, lectura de `store_integrations`, `/api/admin/*`) exclusivamente en servidor con `createInsForgeAdminClient()` (`role: "admin"`, sin exponer credenciales en variables `NEXT_PUBLIC_`).
- **RLS estricto en el 100% de las tablas `public`:**
  - Revocar siempre los privilegios amplios por defecto (`REVOKE ALL ON public.<tabla> FROM anon, authenticated;`) antes de otorgar permisos mínimos (`GRANT`).
  - Cero políticas `USING (true)` en tablas de negocio.
  - Usar `public.has_store_role(store_id, ARRAY[...])` (`SECURITY DEFINER`, `SET search_path = pg_catalog, public, pg_temp`) para evitar recursión infinita.
  - Proteger `store_id` como inmutable con trigger `BEFORE UPDATE`.
  - Secretos de integración solo en `public.store_integrations` (sin acceso para `anon` ni `authenticated`).
- **Cero secretos en el repositorio:** Nunca escribir claves reales (`uak_`, `ik_`, tokens, feed secrets) en código, migraciones ni `MEMORY.md`. Usar `.env.local` (ignorado en `.gitignore`) y documentar solo variables en `.env.example`.

---

## 5. Reglas de WooCommerce (Zero-Overhead)

- El snippet/plugin de WordPress jamás fuerza sesión WC a bots ni a tráfico sin señales de tracking; TTL máximo 48h.
- Feeds paginados obligatorios (máx. 250 elementos/página) y webhooks no bloqueantes (`blocking => false`).
- `conversion_update` nunca sobrescribe `first_platform`, `last_platform`, UTMs ni `lead_status` existentes.

---

## 6. Cierre Obligatorio y Estándar de Documentación

Al finalizar cada Fase o Isla (antes de responder al usuario):
1. Ejecutar `npm run check` (`typecheck` + `lint` + `test:core` + `build` con salida `0`).
2. Ejecutar revisión `/ponytail-review` y verificar que ningún archivo en `src/` supera las 300 líneas.
3. Actualizar el grafo `/graphify` (`graphify-out/GRAPH_REPORT.md` y `graphify-out/graph.json`).
4. **Actualizar la documentación según el rol exacto de cada archivo (nunca mezclar):**
   - **`CHANGELOG.md`:** Historial detallado versión por versión (qué archivos, migraciones, endpoints y tests cambiaron).
   - **`MEMORY.md`:** Mantenerlo **corto y ejecutivo** (mapa de islas, invariantes vigentes y preguntas abiertas; jamás copiar el diario del `CHANGELOG.md`).
   - **`DESARROLLO_POR_FASES.md`:** Marcar los criterios completados (`[x]`) y reflejar nuevas decisiones de roadmap o alcance.
   - **`src/lib/<isla>/README.md` (≤ 50 líneas):** Crear o actualizar el contrato local de la isla tocada con 5 bloques fijos: *Propósito*, *Archivos clave*, *Tablas/RPCs/Endpoints*, *Invariantes (NO romper)* y *Comando `node --test`*.
5. Resumir qué se hizo, resultados de verificación y qué queda abierto. **Detenerse sin avanzar a la fase/isla siguiente.**
