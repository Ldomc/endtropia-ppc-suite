# Isla M01 — Auth Nativa, Sesiones, Rate Limit e Invitaciones (`src/lib/auth/`)

Autenticación SSR propia sobre PostgreSQL 16 (`scrypt` + `auth.sessions`), anti-fuerza bruta, resets SHA-256, CSRF e invitaciones atómicas.

## Archivos clave
- `password.ts` & `passwordReset.ts`: hashing `scryptSync` + `timingSafeEqual` y resets de un solo uso (24h).
- `rateLimit.ts` & `rateLimitCore.ts`: bloqueo progresivo por email/IP en `auth.rate_limits` antes de `scrypt`.
- `session.ts`: sesiones en `auth.sessions` (`et_session` `httpOnly`) e invalidación en cambios de acceso.
- `cookieSecurity.ts` & `requestGuards.ts`: detección HTTPS/proxy y `assertSameOriginMutation()` (CSRF).
- `redirects.ts`, `invitations.ts` & `userProvisioning.ts`: `sanitizeNextPath()`, tokens SHA-256 y aprovisionamiento `/admin`.

## Tablas BD / Endpoints conectados
- Tablas: `auth.users`, `auth.sessions`, `auth.rate_limits`, `auth.password_resets`, `public.store_invitations`, `public.store_members`, `public.platform_admins`.
- Rutas: `/api/auth/{refresh,signup,reset-password}`, `/api/invitations/accept`, `/api/admin/users`, `/login`, `/signup`, `/invite/[token]`, `/reset-password/[token]`.

## Invariantes (NO romper)
- Cookie `et_session` siempre `httpOnly`; validar rate limit en BD antes de ejecutar `scryptSync`.
- Aceptar invitaciones en transacción única (`FOR UPDATE`), invalidando caché de sesión y auto-logueando cuentas nuevas.
- `ALLOW_PUBLIC_SIGNUP` es `false` por defecto; no eliminar Super Admins ni el último `owner` de una tienda.

## Tests nativos
```bash
node --test src/lib/auth/password.test.ts src/lib/auth/redirects.test.ts src/lib/auth/invitations.test.ts src/lib/auth/rateLimitCore.test.ts
```
