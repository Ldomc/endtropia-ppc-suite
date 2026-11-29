# Isla Cola de Trabajos (`src/lib/jobs/`)

## Propósito
Worker transaccional desacoplado sobre `public.system_jobs` (`FOR UPDATE SKIP LOCKED`) para ejecutar sincronizaciones Mirakl/BackMarket, polling asíncrono, procesado de pedidos y refresco de KPIs diarios (`refresh_daily_kpis`) fuera del hilo HTTP.

## Archivos clave
- `types.ts`: `systemJobTypeSchema`, `marketplaceJobPayloadSchema`, `computeRetryBackoffSeconds()`.
- `queueCore.ts`: `processJobsBatchCore()` (transiciones `completed` / `retried` / `failed`) y `verifyCronRequestSecret()`.
- `jobWorker.ts`: `enqueueSystemJob()`, `enqueueActiveMarketplaceSyncJobs()`, `runSystemJobsWorker()`.

## Tablas / RPCs / Endpoints
- Tabla / RPC: `public.system_jobs`, `public.claim_system_jobs(p_limit, p_stale_minutes)`.
- Endpoints: `/api/cron/process-jobs`, `/api/cron/sync-marketplaces?enqueue=1`.

## Invariantes (NO romper)
- `claim_system_jobs` usa `FOR UPDATE SKIP LOCKED` y recupera jobs bloqueados en `processing > 15m`.
- Todo handler es fail-closed respecto a `stores.active` y `store_modules`.

## Comando `node --test`
`node --test src/lib/jobs/jobQueue.test.ts`
