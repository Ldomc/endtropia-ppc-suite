# Isla M01 — Auth, Sesiones, CSRF e Invitaciones (`src/lib/auth/`)

Autenticación SSR sobre `@insforge/sdk/ssr`, protección anti-open-redirect, guardas CSRF e invitaciones seguras por token SHA-256.

## Archivos clave
- `cookieSecurity.ts`: detección HTTPS/proxy para cookies `httpOnly`.
- `requestGuards.ts`: `assertSameOriginMutation()` (validación CSRF en mutaciones).
- `redirects.ts`: `sanitizeNextPath()` y `resolveSelectedStore()`.
- `invitations.ts`: generación/hash SHA-256 de tokens de invitación (7 días) y flag `ALLOW_PUBLIC_SIGNUP`.
- `userProvisioning.ts`: aprovisionamiento de cuentas desde `/admin` e invitaciones.

## Tablas BD / Endpoints conectados
- Tablas: `public.store_invitations`, `public.store_members`, `public.platform_admins`.
- Rutas: `/api/auth/refresh`, `/api/auth/signup`, `/api/invitations/accept`, `/login`, `/signup`, `/invite/[token]`.

## Invariantes (NO romper)
- `insforge_refresh_token` siempre `httpOnly` en servidor.
- `ALLOW_PUBLIC_SIGNUP` es `false` por defecto (registro cerrado salvo invitación o Super Admin).
- Toda mutación `POST`/`PUT`/`DELETE` de usuario debe pasar por `assertSameOriginMutation()`.

## Tests nativos
```bash
node --test src/lib/auth/redirects.test.ts src/lib/auth/invitations.test.ts
```
