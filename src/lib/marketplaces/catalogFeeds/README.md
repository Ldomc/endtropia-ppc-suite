# Isla Feeds de Catálogo & Comercio IA (`src/lib/marketplaces/catalogFeeds/`)

## Propósito
Motor de feeds privados (`hash32`) para **Google Shopping** (XML RSS 2.0 `g:*`), **Meta Catalog** (`metaFormatter.ts`) y **OpenAI Product Feed** (`openaiFormatter.ts`), con PVP exacto sin márgenes, reservas de stock y mapeo estricto de `pa_estado`.

## Archivos clave
- `types.ts`: `CATALOG_FEED_CHANNELS` (`google_shopping`, `meta_catalog`, `openai_feed`), esquemas Zod y matching de condición.
- `feedFormatters.ts`: utilidades XML/UTM y renderizador Google Shopping (`renderCatalogRssXml`).
- `metaFormatter.ts` / `openaiFormatter.ts`: renderizadores aislados por canal conforme a `doc_meta/` y `doc_openia/`.
- `feedBuilder.ts`: `buildCatalogFeedOutput()` (PVP exacto sin márgenes, `emit_out_of_stock`, `category_google_categories` Padre→Hijo) usando `../shared/`.
- `feedServer.ts`: `serveCatalogFeed()` y `computeCatalogFeedStatsForStore()` apoyados en `../shared/feedLoader.ts`.

## Tablas/RPCs/Endpoints
- BD/RPCs: `store_modules` (`feed_google_shopping`, `feed_meta_shop`, `feed_openai_shopping`), `store_marketplace_configs`, `store_marketplace_credentials`, `products`, `product_channel_overrides`, `stock_reservations`, `get_store_categories()`.
- Endpoints: `/api/feeds/catalog/[channel]/[feedFile]`, `/api/stores/[id]/marketplaces/feeds/[channel]/{config,conditions,preview}`.

## Invariantes (NO romper)
- **Cero Google Ads API** (solo feed XML Merchant Center).
- Gating fail-closed en `store_modules` y `hash32` vía `loadStoreFeedContext()`; omitir ofertas si `pa_estado` está vacío o sin mapear.

## Comando `node --test`
`node --test src/lib/marketplaces/catalogFeeds/feedBuilder.test.ts`
