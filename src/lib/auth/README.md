# Isla M01 — Auth Nativa, Sesiones, Rate Limit, 2FA TOTP e Invitaciones (`src/lib/auth/`)

Autenticación SSR propia sobre PostgreSQL 16 (`scrypt` + `auth.sessions`), 2FA TOTP (RFC 6238), anti-fuerza bruta, resets SHA-256, CSRF e invitaciones atómicas.

## Archivos clave
- `password.ts` & `passwordReset.ts`: hashing `scryptSync` + `timingSafeEqual` y resets de un solo uso (24h).
- `totp.ts`, `mfaStore.ts` & `mfaChallenges.ts`: TOTP RFC 6238, secreto cifrado AES-256-GCM, códigos de recuperación y retos `et_mfa`.
- `rateLimit.ts` & `rateLimitCore.ts`: bloqueo progresivo por email/IP en `auth.rate_limits` antes de `scrypt`.
- `session.ts`, `cookieSecurity.ts` & `requestGuards.ts`: sesiones `et_session` `httpOnly`, detección HTTPS y `assertSameOriginMutation()`.
- `redirects.ts`, `invitations.ts` & `userProvisioning.ts`: `sanitizeNextPath()`, tokens SHA-256 y aprovisionamiento `/admin`.

## Tablas BD / Endpoints conectados
- Tablas: `auth.users`, `auth.sessions`, `auth.user_mfa`, `auth.mfa_challenges`, `auth.rate_limits`, `auth.password_resets`, `public.{store_invitations,store_members,platform_admins}`.
- Rutas: `/api/auth/{refresh,signup,reset-password,mfa,mfa/verify}`, `/api/invitations/accept`, `/api/admin/users`, `/login`, `/login/verify`, `/security`, `/invite/[token]`, `/reset-password/[token]`.

## Invariantes (NO romper)
- Cookie `et_session` y `et_mfa` siempre `httpOnly`; validar rate limit antes de `scryptSync` y no crear `et_session` hasta superar el reto 2FA.
- Secreto TOTP cifrado con AES-256-GCM (`AUTH_SESSION_SECRET`), anti-replay por `last_used_step` y códigos de recuperación hasheados con SHA-256.
- Aceptar invitaciones en transacción única (`FOR UPDATE`), invalidando caché de sesión y auto-logueando cuentas nuevas.

## Tests nativos
```bash
node --test src/lib/auth/password.test.ts src/lib/auth/redirects.test.ts src/lib/auth/invitations.test.ts src/lib/auth/rateLimitCore.test.ts src/lib/auth/totp.test.ts
```
