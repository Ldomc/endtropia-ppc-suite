# Isla Mirakl MMP (`src/lib/marketplaces/mirakl/`)

## Propósito
Motor genérico para 9 canales Mirakl (`pccomponentes`, `mediamarkt`, `carrefour`, `phonehouse`, `worten`, `elcorteingles`, `conforama`, `decathlon`, `pixmania`): exportación CSV (`OF01`), polling (`OF02`), reporte de errores (`OF03`) y autodescubrimiento (`OF61`/`AF01`).

## Archivos clave
- `types.ts`: esquemas Zod (`marketplaceConfigSchema`, `categoryMarginRuleSchema`) y `SyncSummary`.
- `csvProfiles.ts` & `csvBuilder.ts`: perfiles `standard` (8 cols), `mediamarkt` (11/12 cols `dual_strike`) y `es_fiscal` (10 cols `canon`/`tipo-iva`).
- `platformDiscovery.ts`: `validateCustomMiraklUrl()` anti-SSRF y autodescubrimiento `OF61`/`AF01`.
- `backofficeLinks.ts`: constructor SSRF-safe de los 8 deep-links al portal Mirakl (pedidos, devoluciones, incidencias, ratings, MCM y contabilidad).
- `client.ts` & `syncExecutor.ts`: cliente HTTP Mirakl (`OF01/02/03`, `OR11/21`) y orquestador fail-closed.
- `pricing.ts`, `eanWaterfall.ts`, `categoryTree.ts`, `offerHelpers.ts`: re-exports limpios desde `../shared/`.

## Tablas/RPCs/Endpoints
- BD/RPCs: `store_modules`, `store_marketplace_configs`, `store_marketplace_credentials` (admin), `products`, `product_channel_overrides`, `stock_reservations`, `get_store_categories()`.
- Endpoints: `/api/stores/[id]/marketplaces/[channel]/{config,conditions,discover,sync,status,error-report}`, `/api/cron/sync-marketplaces`.

## Invariantes (NO romper)
- Fail-closed en `environment === "test"` sin URL sandbox (`getMiraklBaseUrl`) y `validateCustomMiraklUrl()` solo HTTPS público.
- Cero fallbacks silenciosos en `pa_estado`; `OF61` (`discovered_states`) tiene prioridad en UI cuando existe.

## Comando `node --test`
`node --test src/lib/marketplaces/mirakl/offerCsv.test.ts src/lib/marketplaces/mirakl/mediamarktCsv.test.ts src/lib/marketplaces/mirakl/esFiscalCsv.test.ts src/lib/marketplaces/mirakl/platformDiscovery.test.ts src/lib/marketplaces/mirakl/backofficeLinks.test.ts src/lib/marketplaces/mirakl/sharedReexports.test.ts`
