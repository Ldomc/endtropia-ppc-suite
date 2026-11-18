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

- **Fase 0 — Cimientos, Limpieza, InsForge, Auth/RLS y Gobernanza:** **Completada** (`npm run check` OK, `/ponytail-review` aplicado, `/graphify` generado con 190 nodos / 320 aristas / 10 comunidades).
- **Fase 1 — Métricas KPI de Pedidos WooCommerce, Plataformas, Pasarelas y CPA:** Siguiente fase.
- **Fase 2 — Centinela Antifraude y Rescate Comercial:** Pendiente.
- **Fase 3 — Onboarding Multitienda Rápido:** Pendiente.
- **Fase 4 — Catálogo de Productos (Edición y Sync WooCommerce):** Pendiente.
- **Fase 5 — Sincronización con Marketplaces:** Pendiente.

---

## 3. Esquema Multi-Tenant Actual (`migrations/20261118130920_multitenant-core.sql`)

| Tabla | Propósito | Acceso `anon` | Acceso `authenticated` (RLS) |
| :--- | :--- | :---: | :--- |
| `public.stores` | Tiendas/tenants (`slug`, `name`, `domain`, `currency`, `active`) | Ninguno | `SELECT` si miembro; `UPDATE` (campos seguros) si `owner`/`admin` |
| `public.store_members` | Membresías y roles (`owner`, `admin`, `viewer`) | Ninguno | `SELECT` propio o si `owner`/`admin`; `INSERT`/`UPDATE(role)`/`DELETE` solo `owner` |
| `public.store_integrations` | Secretos por tienda (`woo_base_url`, `woo_feed_secret`, `webhook_secret`, `telegram_chat_id`) | Ninguno | Ninguno (solo `project_admin` vía servidor `createAdminClient`) |
| `public.orders` | Pedidos WooCommerce, atribución First/Last-Touch, pasarelas, identidad antifraude (`customer_city` incluido) y CRM | Ninguno | `SELECT` si miembro; `UPDATE(lead_status, crm_notes)` si `owner`/`admin` |
| `public.channel_expenses` | Gasto mensual por marketplace/canal para CPA/ROAS/MER | Ninguno | `SELECT` si miembro; `INSERT`/`UPDATE`/`DELETE` si `owner`/`admin` |

**Invariantes de seguridad aplicados:**
- Función `public.has_store_role(p_store_id uuid, p_roles text[])` con `SECURITY DEFINER` y `SET search_path = pg_catalog, public, pg_temp`.
- Trigger `public.prevent_store_id_change()` impide mover filas entre tenants en `store_members`, `orders` y `channel_expenses`.
- Cero políticas `USING (true)`.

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

---

## 5. Inventario de Tiendas Configuradas

- Pendiente de dar de alta las 2 tiendas iniciales y sus usuarios en InsForge (ver *Preguntas abiertas*).

---

## 6. Preguntas Abiertas

1. **Datos de las 2 tiendas iniciales:** Para cargar las 2 tiendas iniciales y probar Fase 1 con datos reales, necesitaremos sus `slug`, `name`, `domain`, URL del feed WooCommerce y el email de los usuarios iniciales que tendrán acceso (`owner`/`admin`/`viewer`).
2. **Verificación de email en InsForge Auth:** InsForge tiene `Email Verification: Yes (code)` activo por defecto. Para cuentas creadas para clientes desde administración (o alta rápida), confirmar si mantendremos verificación por código o si desactivaremos/gestionaremos el alta de usuarios desde panel admin en Fase 3.
3. **Diccionario global de comisiones por marketplace y pasarela:** Pendiente recibir las comisiones reales de cada marketplace/pasarela. En Fase 1 se propone diccionario global tipado en código (`src/lib/metrics/commissions.ts`) heredado por todas las tiendas, con override opcional por `store_id` en BD solo cuando una tienda tenga tarifa negociada distinta.
4. **Advisor de InsForge (2 avisos estructurales esperados):** Confirmar si dejar visibles o suprimir `rls-no-policy` en `store_integrations` (bloqueo intencional a clientes) y `dangerous-function` en `has_store_role` (`SECURITY DEFINER` requerido para evitar recursión RLS).
