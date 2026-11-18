# CHANGELOG.md — Endtropia Hub

Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.1.0/).

## [0.1.0] — Fase 0: Reinicio Limpio, InsForge Multi-Tenant, RLS y Gobernanza

### Eliminado
- Purga total del legado de Google Ads (API, GAQL, campañas, keywords, PMax, scripts Python, workflows antiguos) y del esquema/cliente de Supabase.
- Eliminación de todas las credenciales hardcodeadas del repositorio anterior.

### Añadido
- Vinculación de proyecto InsForge (`Endtropia-Hub`) mediante `@insforge/cli` y configuración del servidor MCP de InsForge para Antigravity.
- Migración SQL inicial `migrations/20261118130920_multitenant-core.sql` con tablas `stores`, `store_members`, `store_integrations`, `orders` (incluyendo `customer_city`) y `channel_expenses`.
- Aislamiento estricto multi-tenant con RLS real (`public.has_store_role` `SECURITY DEFINER`), revocación de permisos amplios por defecto, grants por columna en `orders` y `stores`, y triggers `prevent_store_id_change`.
- Aplicación base Next.js 15 App Router en la raíz (`src/`) con TypeScript estricto, Tailwind CSS 3.4, Zod y `@insforge/sdk/ssr`.
- Autenticación SSR por usuario/contraseña (`/login`, Server Actions con cookies `httpOnly`, `/api/auth/refresh`, `src/middleware.ts`) y shell multitienda con `StoreSwitcher` filtrado por RLS.
- Gate automatizado `npm run check` (`typecheck` + `lint` + `node --test` + `build`).
- Documentación de gobernanza y memoria viva: `AGENTS.md`, `MEMORY.md`, `DESARROLLO_POR_FASES.md` y grafo inicial en `graphify-out/GRAPH_REPORT.md`.
