# Isla M10/M11 — Motor Marketplaces, Mirakl, Feeds XML & Pedidos (`src/lib/marketplaces/`)

## Propósito
Registro modular de canales Mirakl (`pccomponentes`, `mediamarkt`, `carrefour`, `phonehouse`; `worten` stub inactivo), feeds XML privados `hash32` (`idealo`, `kuantokusta`) y motor unificado de pedidos con reserva atómica (`order_auto_accept`, Isla 6A).

## Archivos clave
- `registry.ts`, `channelCatalog.ts`, `configDiff.ts` & `productOverrides.ts`: registro Mirakl (`urls.test?`, perfiles `standard`/`mediamarkt`/`es_fiscal`), catálogo UX 3 niveles, diff puro y overrides por producto (`5B-4`).
- `mirakl/{pricing,categoryTree,eanWaterfall,offerHelpers,csvProfiles,csvBuilder,client,syncExecutor}.ts`: comisión neta `PVP/(1-%)`, herencia Padre → Subcategorías, perfiles CSV (`standard` 8-col, `mediamarkt` 11/12-col, `es_fiscal` 10-col), guarda fail-closed `getMiraklBaseUrl()` y API Mirakl `OF01`/`OF02`/`OF03` + `OR11`/`OR21`.
- `idealo/{types,feedBuilder,feedServer,clickTracker}.ts` *(5B-2)* y `kuantokusta/{types,feedBuilder,feedServer}.ts` *(5B-3)*: feeds XML `hash32`, Click Tracker CPC y tarifas `MKP`/`DUO`.
- `orders/{types,miraklTypes,settings,orderNormalizer,wooPayloadBuilder,miraklAdapter,kuantoKustaAdapter,wooOrderInjector,orderEngineCore,orderEngine}.ts` *(6A)*: bucle multi-pedido, configuración en `store_modules.settings`, reserva atómica, commit sincronizado con stock, paginación KMS, inyección idempotente a WooCommerce v3.6.1 y alertas Telegram.

## Tablas/RPCs/Endpoints
- BD/RPCs: `store_marketplace_configs`, `store_marketplace_credentials` (`REVOKE ALL`, incluye `secondary_api_key` KMS), `marketplace_orders`, `stock_reservations`, `reserve_stock_for_marketplace_order()`, `commit_marketplace_order_reservations()`, `channel_clicks`, `get_channel_click_audit()`, `products`, `product_channel_overrides`, `store_modules`.
- Endpoints: `/api/stores/[id]/marketplaces/[channel]/{config,conditions,sync,status,error-report}`, `/api/stores/[id]/marketplaces/orders{,/config}`, `/api/stores/[id]/products/[productId]/overrides`, `/api/cron/{sync-marketplaces,process-orders}`, `/api/feeds/{idealo,kuantokusta}/[feedFile]`, `/c/idealo/[storeSlug]/[productId]`, `/marketplace-orders`.

## Invariantes (NO romper)
- Secretos (`api_key`, `secondary_api_key` KMS, `feed_token` `hash32` con `timingSafeEqual` y `401` uniforme) solo en `store_marketplace_credentials` vía `createAdminClient()`, filtrados con `.eq("store_id", storeId)` y comprobando siempre `{ error }`.
- Gobernanza `store_modules` estricta **fail-closed** (`marketplace_*` y `order_auto_accept`) y `get_store_categories(uuid)` como `SECURITY INVOKER`; `getMiraklBaseUrl()` falla cerrado si `environment === "test"` sin `urls.test` verificada (nunca cae a `prod`).
- Comisión neta universal `PVP / (1 - tasaEfectiva/100)` vía `calculateOfferPrice()`; `pa_estado` vacío o sin mapear nunca cae a `Nuevo`/`NEW` (se omite).
- `standard` (PcC 8 cols), `mediamarkt` (11/12 cols + `dual_strike` sin `discount-price >= price`) y `es_fiscal` (10 cols Carrefour/PhoneHouse con `state`, `canon`, `tipo-iva`) permanecen aislados sin regresiones.
- Pedidos 6A: iterar **secuencialmente** (`FOR UPDATE` antes de idempotencia, reserva previa a aceptar, sin auto-rechazo por falta de stock ni reproceso de `manual_resolved`, cierre atómico `commit_marketplace_order_reservations()`).

## Comando `node --test`
```bash
node --test src/lib/marketplaces/configDiff.test.ts src/lib/marketplaces/productOverrides.test.ts src/lib/marketplaces/mirakl/pricing.test.ts src/lib/marketplaces/mirakl/eanWaterfall.test.ts src/lib/marketplaces/mirakl/offerCsv.test.ts src/lib/marketplaces/mirakl/mediamarktCsv.test.ts src/lib/marketplaces/mirakl/esFiscalCsv.test.ts src/lib/marketplaces/mirakl/categoryTree.test.ts src/lib/marketplaces/idealo/feedBuilder.test.ts src/lib/marketplaces/idealo/clickTracker.test.ts src/lib/marketplaces/kuantokusta/feedBuilder.test.ts src/lib/marketplaces/orders/orderNormalizer.test.ts src/lib/marketplaces/orders/orderEngineCore.test.ts
```
