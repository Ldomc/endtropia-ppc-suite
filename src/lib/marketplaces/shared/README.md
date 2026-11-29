# Isla Marketplaces Shared (`src/lib/marketplaces/shared/`)

## Propósito
Utilidades canónicas transversales para todos los canales: cálculo de comisión neta (`PVP/(1-% )`), cascada de EAN, jerarquía de categorías, helpers de ofertas, parser `hash32` y cargador SSR de contexto de feeds.

## Archivos clave
- `pricing.ts`: fórmula `calculateOfferPrice()` y tipos `PriceStrategy`, `RoundStrategy`, `CategoryMarginRule`.
- `eanWaterfall.ts`: `resolveOfferEan()`, `sanitizeBarcode()` e `isValidBarcode()` (`GTIN-8/12/13/14`).
- `categoryTree.ts`: `buildCategoryHierarchyIndex()`, `getProductCategoryLayers()` y `formatCategoryBreadcrumb()`.
- `offerHelpers.ts`: `escapeCsvField()`, `resolveConditionStateCode()`, `resolveCategoryMarkupPct()`, `isProductInCategoryFilter()`, `resolveMiraklVatRate()` y `resolveMiraklOfferPricing()`.
- `feedParsing.ts` & `feedLoader.ts`: `parseCapabilityFeedFilename()`, `safeTokenEqual()` (`timingSafeEqual`), `loadStoreFeedContext()` y `scanStoreConditions()`.
- `channelStateStore.ts`: `buildChannelStateRows()` y `persistChannelSyncStates()` sobre `product_channel_states`.

## Tablas/RPCs/Endpoints
- Tablas/RPCs: `stores`, `store_modules`, `store_marketplace_configs`, `store_marketplace_credentials` (admin), `store_integrations`, `products`, `product_channel_overrides`, `product_channel_states`, `stock_reservations`, `get_store_categories()`.

## Invariantes (NO romper)
- Cero imports hacia `mirakl/`, `idealo/`, `kuantokusta/`, `catalogFeeds/` o `backmarket/`.
- Gross-up obligatorio `PVP / (1 - pct/100)` (tope `95%`); `pa_estado` sin mapear jamás hace fallback a `Nuevo`.
- Auth `hash32` siempre con `safeTokenEqual()` (`timingSafeEqual`) y gating fail-closed en `store_modules`.

## Comando `node --test`
`node --test src/lib/marketplaces/mirakl/pricing.test.ts src/lib/marketplaces/mirakl/eanWaterfall.test.ts src/lib/marketplaces/mirakl/categoryTree.test.ts src/lib/marketplaces/shared/channelStateStore.test.ts`
