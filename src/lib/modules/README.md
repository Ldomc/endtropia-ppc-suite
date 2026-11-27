# Isla M02 Gobernanza Modular (`src/lib/modules/`)

## Propósito
Registro central de los 25 módulos SaaS por tienda (`18` implementados + `7` Próximamente), categorización (`Base`, `Marketplaces`, `Feeds & Marketing`, `Operaciones`), filtros, contadores y resolución fail-closed con claves legacy.

## Archivos clave
- `moduleRegistry.ts`: `MODULE_REGISTRY`, `isKnownModule()` (`Object.hasOwn`), `getModulesByCategory()` y definición de `legacyKeys` (`channel_pccomponentes`) y `badgeHint`.
- `moduleFilters.ts`: `MODULE_CATEGORY_ORDER`, `MODULE_CATEGORY_META`, `resolveModuleEnabled()`, `filterModules()` y `computeModuleStats()`.
- `moduleRegistry.test.ts`: verificación de clasificación `18/7`, `legacyKeys`, filtros, contadores y rechazo de claves de prototipo (`toString`, `constructor`, `__proto__`).

## Tablas/RPCs/Endpoints
- BD: `public.store_modules` (`store_id`, `module_key`, `enabled`, `settings` JSONB).
- Endpoints: `GET/PATCH /api/admin/stores/[id]/modules` (`requireSuperAdmin()`, CSRF y Zod).

## Invariantes (NO romper)
- Fail-closed: todo módulo con `implemented: false` devuelve `enabled = false` y es rechazado con HTTP `400` en `PATCH`.
- Validar claves con `Object.hasOwn(MODULE_REGISTRY, key)` y preservar `store_modules.settings` cuando `settings` se omite en `PATCH`.

## Comando `node --test`
`node --test src/lib/modules/moduleRegistry.test.ts`
