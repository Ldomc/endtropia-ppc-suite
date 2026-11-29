# Contrato local — `src/lib/cache`

## Propósito
Caché distribuida opcional vía Redis REST (`REDIS_REST_URL` + `REDIS_REST_TOKEN`) con L1 en memoria (`Map`) y fallback fail-open para métricas multi-tienda.

## Archivos clave
- `src/lib/cache/storeCache.ts`: cliente REST sin dependencias externas + L1 acotado (`300` claves).
- `src/lib/cache/storeCache.test.ts`: pruebas unitarias de TTL, evicción, prefijos y mock Redis REST.

## Tablas / RPCs / Endpoints
- Variables opcionales: `REDIS_REST_URL`, `REDIS_REST_TOKEN` (solo servidor).
- Consumido por `src/lib/stores/getStoreMetricsData.ts` e invalidado desde `src/app/api/ingest/orders/route.ts`.

## Invariantes (NO romper)
- Fail-open obligatorio: un timeout o error de Redis jamás debe romper **Rendimiento (`/`)**.
- Cero dependencias npm externas (`fetch` nativo).

## Comando `node --test`
```bash
node --test src/lib/cache/storeCache.test.ts
```
