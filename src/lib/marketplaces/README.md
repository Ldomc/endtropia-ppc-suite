# Isla M10 — Motor Marketplaces & Mirakl Plug-and-Play (`src/lib/marketplaces/`)

Registro modular de canales Mirakl (`pccomponentes`, `mediamarkt`, `worten`), cálculo de precios por comisión neta, cascada de EANs, herencia de categorías y sincronización `OF01`/`OF02`/`OF03`.

## Archivos clave
- `registry.ts`: **punto de entrada único para añadir canales Mirakl** (URLs test/prod, `moduleKey`, estados oficiales, EAN priority y `errorPrefix`).
- `channelCatalog.ts` & `configDiff.ts`: catálogo declarativo UI de 3 niveles (`/marketplaces` Hub, Workspace por canal y Catálogo) y diff puro de cambios sin guardar por pestaña.
- `mirakl/pricing.ts`: cobertura íntegra de comisión neta (`PVP / (1 - pct/100)`, tope `95%`) + redondeos `.95`/`.99`.
- `mirakl/categoryTree.ts`: herencia multinivel Padre → Subcategorías (excepciones hijas prevalecen sobre el padre).
- `mirakl/eanWaterfall.ts`: resolución prioritaria de EAN y validación GTIN regex (`8/12/13/14` dígitos).
- `mirakl/csvBuilder.ts`: generador RFC 4180 (`;`, CRLF), exclusión de padres variables, resta de reservas + safety stock y omisión estricta de estados sin mapear o precio `<= 0`.
- `mirakl/client.ts` & `mirakl/syncExecutor.ts`: cliente HTTP Mirakl y orquestador compartido (manual UI, polling `OF02` y cron).
- `idealo/types.ts`, `idealo/feedBuilder.ts`, `idealo/feedServer.ts` & `idealo/clickTracker.ts` *(Isla 5B-2)*: generador XML Idealo con mapeo estricto case-insensitive de `pa_estado`, Capability URL `/api/feeds/idealo/<slug>_<hash32>.xml`, auditoría forense CPC vía RPC (`stock_at_click`, ráfagas IP, origen Idealo, desglose diario, ROAS/sangradores) y exportación CSV.

## Tablas BD / Endpoints conectados
- Tablas/RPCs: `store_marketplace_configs`, `store_marketplace_credentials` (`REVOKE ALL`), `channel_clicks`, `get_channel_click_audit()`, `products`, `product_channel_overrides`, `stock_reservations`, `store_modules`.
- Rutas Mirakl: `/api/stores/[id]/marketplaces/[channel]/{config,conditions,sync,status,error-report}`, `/api/cron/sync-marketplaces`.
- Rutas Idealo: `/api/feeds/idealo/[feedFile]`, `/c/idealo/[storeSlug]/[productId]`, `/api/stores/[id]/marketplaces/idealo/{config,conditions,clicks}`.

## Invariantes (NO romper)
- Claves API y `feed_token` (hash32 obligatorio anti-enumeración) solo en `store_marketplace_credentials` vía `createAdminClient()`.
- Queries bajo `admin` siempre filtradas con `.eq("store_id", storeId)`.
- Un `pa_estado` vacío o sin mapear (Mirakl e Idealo) **nunca** cae a `Nuevo`/`NEW`: se omite del feed.
- El Click Tracker `/c/idealo/[storeSlug]/[productId]` valida el host destino contra `stores.domain` / `woo_base_url` (anti-Open-Redirect) y persiste en `channel_clicks` vía `after()` sin bloquear el `HTTP 307`.

## Tests nativos
```bash
node --test src/lib/marketplaces/configDiff.test.ts src/lib/marketplaces/mirakl/pricing.test.ts src/lib/marketplaces/mirakl/eanWaterfall.test.ts src/lib/marketplaces/mirakl/offerCsv.test.ts src/lib/marketplaces/mirakl/categoryTree.test.ts src/lib/marketplaces/idealo/feedBuilder.test.ts src/lib/marketplaces/idealo/clickTracker.test.ts
```
