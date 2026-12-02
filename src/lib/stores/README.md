# Isla M02 — Tiendas, Roles, Conector WooCommerce y SSRFSafety (`src/lib/stores/`)

Autorización por rol de tenant, carga de datos de tienda en servidor, validación anti-SSRF y generador del plugin WordPress configurado.

## Archivos clave
- `storeAuth.ts`, `adminAuth.ts` & `memberPermissions.ts`: `requireStoreRole()`, Super Admin (`platform_admins`) y matriz de permisos por rol (`owner` > `admin` > `viewer`).
- `getAccessibleStores.ts` & `getStoreMetricsData.ts`: carga SSR con caché TTL 25s y paralelismo `Promise.all`.
- `urlSafety.ts`: `validateExternalStoreUrl()` (bloqueo SSRF de IPs privadas, loopback, Docker e IPv6-mapped).
- `pluginGenerator.ts` & `connectorTemplate.ts`: inyección segura de constantes en el conector WooCommerce v3.5.1 descargable.

## Tablas BD / Endpoints conectados
- Tablas: `public.stores`, `public.store_members`, `public.store_integrations` (`REVOKE ALL`), `public.store_modules`.
- Rutas: `/api/stores`, `/api/stores/[id]/{integration,members,commissions,test-connection,plugin-download}`, `/api/admin/*`.

## Invariantes (NO romper)
- Nunca consultar URLs externas proporcionadas por el usuario sin pasar antes por `validateExternalStoreUrl()`.
- `store_integrations` jamás se consulta desde cliente; solo vía `createInsForgeAdminClient()`.
- `admin` solo asigna/gestiona roles `admin`/`viewer` y jamás puede alterar `owner` ni cuentas `platform_admins`.

## Tests nativos
```bash
node --test src/lib/stores/pluginGenerator.test.ts src/lib/stores/memberPermissions.test.ts
```
