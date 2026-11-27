# Isla M10/M11/M11B — Motor Marketplaces, Mirakl, Feeds XML/IA & Pedidos (`src/lib/marketplaces/`)

## Propósito
Registro modular de 9 canales Mirakl con autodescubrimiento `OF61`/`AF01` (`pccomponentes`, `mediamarkt`, `carrefour`, `phonehouse`, `worten`, `elcorteingles`, `conforama`, `decathlon`, `pixmania`), feeds privados `hash32` (`idealo`, `kuantokusta`, `google_shopping`, `meta_catalog`, `openai_feed`) y motor de pedidos (`order_auto_accept`).

## Archivos clave
- `registry.ts`, `channelCatalog.ts`, `configDiff.ts` & `productOverrides.ts`: registro Mirakl (`standard`/`mediamarkt`/`es_fiscal`), catálogo UX 3 niveles y overrides (`5B-4`).
- `mirakl/{pricing,categoryTree,eanWaterfall,offerHelpers,csvProfiles,csvBuilder,platformDiscovery,client,syncExecutor}.ts`: comisión neta `PVP/(1-%)`, `OF61`/`AF01` + `custom_api_url` SSRF-safe y API `OF01/02/03` + `OR11/21`.
- `shared/{feedParsing,feedLoader}.ts`, `idealo/*`, `kuantokusta/*` & `catalogFeeds/{types,feedFormatters,feedBuilder,feedServer}.ts` *(5B-2/3 + 5C-2)*: feeds XML/JSONL `hash32`, Click Tracker CPC y `MKP`/`DUO`.
- `orders/{miraklChannelMeta,orderNormalizer,orderEngineCore,orderEngine,...}.ts` *(6A)*: meta de 9 canales Mirakl, reserva atómica, commit sincronizado, KMS, inyección WP v3.6.1 y Telegram.

## Tablas/RPCs/Endpoints
- BD/RPCs: `store_marketplace_configs`, `store_marketplace_credentials` (`REVOKE ALL`), `marketplace_orders`, `stock_reservations`, `reserve_stock_for_marketplace_order()`, `commit_marketplace_order_reservations()`, `channel_clicks`, `get_channel_click_audit()`, `products`, `product_channel_overrides`, `store_modules`.
- Endpoints: `/api/stores/[id]/marketplaces/{[channel]/{config,conditions,discover,sync,status,error-report},idealo/*,kuantokusta/*,feeds/[channel]/*,orders{,/config}}`, `/api/feeds/{idealo,kuantokusta,catalog/[channel]}/[feedFile]`, `/api/cron/{sync-marketplaces,process-orders}`.

## Invariantes (NO romper)
- Secretos (`api_key`, `secondary_api_key`, `feed_token` `hash32` con `timingSafeEqual`) solo vía `createInsForgeAdminClient()`.
- Gobernanza `store_modules` fail-closed (`marketplace_*`, `feed_*`, `order_auto_accept`); `validateCustomMiraklUrl()` solo HTTPS sin hosts internos (SSRF); jamás activar flags en vivo en `movilines`.
- Comisión neta `calculateOfferPrice()`; `pa_estado` sin mapear se omite siempre; `OF61` sobrescribe estados estáticos cuando existe en `extra_settings.discovered_states`.

## Comando `node --test`
```bash
node --test src/lib/marketplaces/configDiff.test.ts src/lib/marketplaces/productOverrides.test.ts src/lib/marketplaces/mirakl/pricing.test.ts src/lib/marketplaces/mirakl/eanWaterfall.test.ts src/lib/marketplaces/mirakl/offerCsv.test.ts src/lib/marketplaces/mirakl/mediamarktCsv.test.ts src/lib/marketplaces/mirakl/esFiscalCsv.test.ts src/lib/marketplaces/mirakl/platformDiscovery.test.ts src/lib/marketplaces/mirakl/categoryTree.test.ts src/lib/marketplaces/idealo/feedBuilder.test.ts src/lib/marketplaces/idealo/clickTracker.test.ts src/lib/marketplaces/kuantokusta/feedBuilder.test.ts src/lib/marketplaces/catalogFeeds/feedBuilder.test.ts src/lib/marketplaces/orders/orderNormalizer.test.ts src/lib/marketplaces/orders/orderEngineCore.test.ts
```
