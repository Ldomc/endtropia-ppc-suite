# Isla M01 — Auth Nativa, Sesiones, CSRF e Invitaciones (`src/lib/auth/`)

Autenticación SSR propia sobre PostgreSQL 16 (`scrypt` + sesiones en `auth.sessions`), anti-open-redirect, guardas CSRF e invitaciones SHA-256.

## Archivos clave
- `password.ts`: hashing `crypto.scryptSync` + verificación `timingSafeEqual`.
- `session.ts`: creación/validación/revocación de sesiones (`auth.sessions`) y cookie `et_session` `httpOnly`.
- `cookieSecurity.ts` & `requestGuards.ts`: detección HTTPS/proxy y `assertSameOriginMutation()` (CSRF).
- `redirects.ts` & `invitations.ts`: `sanitizeNextPath()`, tokens SHA-256 (7 días) y flag `ALLOW_PUBLIC_SIGNUP`.
- `userProvisioning.ts`: aprovisionamiento directo en `auth.users` desde `/admin` e invitaciones.

## Tablas BD / Endpoints conectados
- Tablas: `auth.users`, `auth.sessions`, `public.store_invitations`, `public.store_members`, `public.platform_admins`.
- Rutas: `/api/auth/refresh`, `/api/auth/signup`, `/api/invitations/accept`, `/login`, `/signup`, `/invite/[token]`.

## Invariantes (NO romper)
- Cookie `et_session` siempre `httpOnly` en servidor; sesiones guardadas como hash HMAC-SHA-256 (`AUTH_SESSION_SECRET`).
- `ALLOW_PUBLIC_SIGNUP` es `false` por defecto (registro cerrado salvo invitación o Super Admin).
- Toda mutación de usuario debe pasar por `assertSameOriginMutation()`.

## Tests nativos
```bash
node --test src/lib/auth/password.test.ts src/lib/auth/redirects.test.ts src/lib/auth/invitations.test.ts
```
