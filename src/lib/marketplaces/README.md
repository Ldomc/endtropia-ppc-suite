# Isla M10/M11/M11B — Motor Marketplaces, Mirakl, Feeds XML/IA & Pedidos (`src/lib/marketplaces/`)

## Propósito
Registro modular de canales Mirakl (`pccomponentes`, `mediamarkt`, `carrefour`, `phonehouse`), feeds privados `hash32` (`idealo`, `kuantokusta`, `google_shopping`, `meta_catalog`, `openai_feed`) y motor de pedidos con reserva atómica (`order_auto_accept`, Isla 6A).

## Archivos clave
- `registry.ts`, `channelCatalog.ts`, `configDiff.ts` & `productOverrides.ts`: registro Mirakl (`standard`/`mediamarkt`/`es_fiscal`), catálogo UX 3 niveles y overrides por producto (`5B-4`).
- `mirakl/{pricing,categoryTree,eanWaterfall,offerHelpers,csvProfiles,csvBuilder,client,syncExecutor}.ts`: comisión neta `PVP/(1-%)`, herencia Padre → Subcategorías y API Mirakl `OF01/02/03` + `OR11/21`.
- `shared/{feedParsing,feedLoader}.ts`, `idealo/*`, `kuantokusta/*` & `catalogFeeds/{types,feedFormatters,feedBuilder,feedServer}.ts` *(5B-2/3 + 5C-2)*: feeds XML RSS 2.0 / JSONL con Capability URL `hash32`, Click Tracker CPC y tarifas `MKP`/`DUO`.
- `orders/*.ts` *(6A)*: bucle secuencial, reserva atómica, commit sincronizado con stock, paginación KMS, inyección WP v3.6.1 y alertas Telegram.

## Tablas/RPCs/Endpoints
- BD/RPCs: `store_marketplace_configs`, `store_marketplace_credentials` (`REVOKE ALL`), `marketplace_orders`, `stock_reservations`, `reserve_stock_for_marketplace_order()`, `commit_marketplace_order_reservations()`, `channel_clicks`, `get_channel_click_audit()`, `products`, `product_channel_overrides`, `store_modules`.
- Endpoints: `/api/stores/[id]/marketplaces/{[channel]/*,idealo/*,kuantokusta/*,feeds/[channel]/{config,conditions},orders{,/config}}`, `/api/feeds/{idealo,kuantokusta,catalog/[channel]}/[feedFile]`, `/api/cron/{sync-marketplaces,process-orders}`.

## Invariantes (NO romper)
- Secretos (`api_key`, `secondary_api_key`, `feed_token` `hash32` con `timingSafeEqual` y `401` uniforme) solo vía `createInsForgeAdminClient()`.
- Gobernanza `store_modules` fail-closed (`marketplace_*`, `feed_*`, `order_auto_accept`) y `getMiraklBaseUrl()` fail-closed sin URL sandbox; jamás activar flags en vivo sobre `movilines` sin confirmación explícita.
- Comisión neta universal `calculateOfferPrice()`; `pa_estado` vacío o sin mapear se omite siempre (jamás fallback a `new`/`11`).

## Comando `node --test`
```bash
node --test src/lib/marketplaces/configDiff.test.ts src/lib/marketplaces/productOverrides.test.ts src/lib/marketplaces/mirakl/pricing.test.ts src/lib/marketplaces/mirakl/eanWaterfall.test.ts src/lib/marketplaces/mirakl/offerCsv.test.ts src/lib/marketplaces/mirakl/mediamarktCsv.test.ts src/lib/marketplaces/mirakl/esFiscalCsv.test.ts src/lib/marketplaces/mirakl/categoryTree.test.ts src/lib/marketplaces/idealo/feedBuilder.test.ts src/lib/marketplaces/idealo/clickTracker.test.ts src/lib/marketplaces/kuantokusta/feedBuilder.test.ts src/lib/marketplaces/catalogFeeds/feedBuilder.test.ts src/lib/marketplaces/orders/orderNormalizer.test.ts src/lib/marketplaces/orders/orderEngineCore.test.ts
```
