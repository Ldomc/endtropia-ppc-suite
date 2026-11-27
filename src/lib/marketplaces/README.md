# Isla M10/M11/M11B/M12 — Motor Marketplaces, Mirakl, Feeds, BackMarket & Pedidos (`src/lib/marketplaces/`)

## Propósito
Registro modular de 9 canales Mirakl con autodescubrimiento `OF61`/`AF01` (`pccomponentes`, `mediamarkt`, `carrefour`, `phonehouse`, `worten`, `elcorteingles`, `conforama`, `decathlon`, `pixmania`), feeds privados `hash32` (`idealo`, `kuantokusta`, `google_shopping`, `meta_catalog`, `openai_feed`), BackMarket UE y motor de pedidos (`order_auto_accept`).

## Archivos clave
- `registry.ts`, `channelCatalog.ts`, `hubCatalog.ts`, `cronSync.ts`, `configDiff.ts` & `productOverrides.ts`: registro Mirakl, visibilidad SaaS 3 familias, orquestador cron fail-closed, diff y overrides (`5B-4`).
- `shared/{pricing,eanWaterfall,categoryTree,offerHelpers,feedParsing,feedLoader}.ts`: utilidades canónicas sin dependencias circulares; `mirakl/` re-exporta los 4 helpers base.
- `mirakl/*`, `idealo/*`, `kuantokusta/*`, `catalogFeeds/*` & `backmarket/*`: conectores de canal; `orders/*`: reserva atómica, `commit` sincronizado, KMS, BackMarket y WP v3.6.1.

## Tablas/RPCs/Endpoints
- BD/RPCs: `store_marketplace_configs`, `store_marketplace_credentials` (`REVOKE ALL`), `marketplace_orders`, `stock_reservations`, `reserve_stock_for_marketplace_order()`, `commit_marketplace_order_reservations()`, `channel_clicks`, `get_channel_click_audit()`, `products`, `product_channel_overrides`, `store_modules`.
- Endpoints: `/api/stores/[id]/marketplaces/{[channel]/*,idealo/*,kuantokusta/*,feeds/[channel]/*,backmarket/*,orders{,/config}}`, `/api/feeds/{idealo,kuantokusta,catalog/[channel]}/[feedFile]`, `/api/cron/{sync-marketplaces,process-orders}`.

## Invariantes (NO romper)
- Secretos (`api_key`, `secondary_api_key`, `feed_token` `hash32` con `timingSafeEqual`) solo vía `createInsForgeAdminClient()`.
- Gobernanza `store_modules` fail-closed (`marketplace_*`, `feed_*`, `order_auto_accept`); `validateCustomMiraklUrl()` solo HTTPS sin hosts internos (SSRF); jamás activar flags en vivo en `movilines`.
- Comisión neta `calculateOfferPrice()`; `pa_estado` sin mapear se omite siempre; BackMarket grado `9` usa `rate_refurbished`.

## Comando `node --test`
`node --test src/lib/marketplaces/configDiff.test.ts src/lib/marketplaces/cronSync.test.ts src/lib/marketplaces/hubCatalog.test.ts src/lib/marketplaces/productOverrides.test.ts src/lib/marketplaces/mirakl/*.test.ts src/lib/marketplaces/idealo/*.test.ts src/lib/marketplaces/kuantokusta/feedBuilder.test.ts src/lib/marketplaces/catalogFeeds/feedBuilder.test.ts src/lib/marketplaces/backmarket/csvBuilder.test.ts src/lib/marketplaces/orders/*.test.ts`
