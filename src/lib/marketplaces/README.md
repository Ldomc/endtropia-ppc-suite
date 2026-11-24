# Isla M10 — Motor Marketplaces & Mirakl Plug-and-Play (`src/lib/marketplaces/`)

Registro modular de canales Mirakl (`pccomponentes`, `mediamarkt`, `worten`), cálculo de precios por comisión neta, cascada de EANs, herencia de categorías y sincronización `OF01`/`OF02`/`OF03`.

## Archivos clave
- `registry.ts`: **punto de entrada único para añadir canales Mirakl** (URLs test/prod, `moduleKey`, estados oficiales, EAN priority y `errorPrefix`).
- `mirakl/pricing.ts`: cobertura íntegra de comisión neta (`PVP / (1 - pct/100)`, tope `95%`) + redondeos `.95`/`.99`.
- `mirakl/categoryTree.ts`: herencia multinivel Padre → Subcategorías (excepciones hijas prevalecen sobre el padre).
- `mirakl/eanWaterfall.ts`: resolución prioritaria de EAN y validación GTIN regex (`8/12/13/14` dígitos).
- `mirakl/csvBuilder.ts`: generador RFC 4180 (`;`, CRLF), exclusión de padres variables, resta de reservas + safety stock y omisión estricta de estados sin mapear o precio `<= 0`.
- `mirakl/client.ts` & `mirakl/syncExecutor.ts`: cliente HTTP Mirakl y orquestador compartido (manual UI, polling `OF02` y cron).

## Tablas BD / Endpoints conectados
- Tablas: `store_marketplace_configs`, `store_marketplace_credentials` (`REVOKE ALL`), `products`, `product_channel_overrides`, `stock_reservations`, `store_modules`.
- Rutas: `/api/stores/[id]/marketplaces/[channel]/{config,conditions,sync,status,error-report}`, `/api/cron/sync-marketplaces`.

## Invariantes (NO romper)
- Claves API solo en `store_marketplace_credentials` vía `createAdminClient()`.
- Queries bajo `admin` siempre filtradas con `.eq("store_id", storeId)`.
- Un `pa_estado` vacío o sin mapear **nunca** cae a `11 (Nuevo)`: se omite y graba el motivo en `products.last_sync_error`.

## Tests nativos
```bash
node --test src/lib/marketplaces/mirakl/pricing.test.ts src/lib/marketplaces/mirakl/eanWaterfall.test.ts src/lib/marketplaces/mirakl/offerCsv.test.ts src/lib/marketplaces/mirakl/categoryTree.test.ts
```
