# Isla M10/M11 — Motor Marketplaces, Mirakl, Feeds XML & Pedidos (`src/lib/marketplaces/`)

## Propósito
Registro modular de canales Mirakl (`pccomponentes`, `mediamarkt`, `worten`), feeds XML privados `hash32` (`idealo`, `kuantokusta`) y motor unificado de pedidos y auto-aceptación con reserva atómica (`order_auto_accept`, Isla 6A).

## Archivos clave
- `registry.ts`, `channelCatalog.ts`, `configDiff.ts` & `productOverrides.ts`: registro Mirakl (`pccomponentes-prod.mirakl.net`, `moduleKeys`, perfiles CSV), catálogo UX 3 niveles, diff puro y overrides por producto (`5B-4`).
- `mirakl/{pricing,categoryTree,eanWaterfall,offerHelpers,csvBuilder,client,syncExecutor}.ts`: comisión neta `PVP/(1-%)`, herencia Padre → Subcategorías, CSV PcC/MediaMarktSaturn y API Mirakl `OF01`/`OF02`/`OF03` + `OR11`/`OR21`.
- `idealo/{types,feedBuilder,feedServer,clickTracker}.ts` *(5B-2)* y `kuantokusta/{types,feedBuilder,feedServer}.ts` *(5B-3)*: feeds XML `hash32`, Click Tracker CPC y tarifas `MKP`/`DUO`.
- `orders/{types,miraklTypes,settings,orderNormalizer,wooPayloadBuilder,miraklAdapter,kuantoKustaAdapter,wooOrderInjector,orderEngineCore,orderEngine}.ts` *(6A)*: bucle multi-pedido, configuración en `store_modules.settings`, reserva atómica, commit sincronizado con stock, paginación KMS, inyección idempotente a WooCommerce v3.6.1 y alertas Telegram por tienda.

## Tablas/RPCs/Endpoints
- BD/RPCs: `store_marketplace_configs`, `store_marketplace_credentials` (`REVOKE ALL`, incluye `secondary_api_key` KMS), `marketplace_orders`, `stock_reservations`, `reserve_stock_for_marketplace_order()`, `commit_marketplace_order_reservations()`, `channel_clicks`, `get_channel_click_audit()`, `products`, `product_channel_overrides`, `store_modules`.
- Endpoints: `/api/stores/[id]/marketplaces/[channel]/{config,conditions,sync,status,error-report}`, `/api/stores/[id]/marketplaces/orders{,/config}`, `/api/stores/[id]/products/[productId]/overrides`, `/api/cron/{sync-marketplaces,process-orders}`, `/api/feeds/{idealo,kuantokusta}/[feedFile]`, `/c/idealo/[storeSlug]/[productId]`, vista `/marketplace-orders`.

## Invariantes (NO romper)
- Secretos (`api_key`, `secondary_api_key` KMS, `feed_token` `hash32` con `timingSafeEqual` y `401` uniforme) solo en `store_marketplace_credentials` vía `createAdminClient()`, filtrados con `.eq("store_id", storeId)` y comprobando siempre `{ error }`.
- Gobernanza `store_modules` estricta **fail-closed** (`marketplace_*` y `order_auto_accept`) y `get_store_categories(uuid)` como `SECURITY INVOKER` bajo RLS de `products`.
- Comisión neta universal `PVP / (1 - tasaEfectiva/100)` vía `calculateOfferPrice()`; `pa_estado` vacío o sin mapear nunca cae a `Nuevo`/`NEW` (se omite).
- En `dual_strike` (MediaMarkt), nunca emitir `discount-price >= price`; PcComponentes mantiene sus 8 columnas estándar intactas.
- Pedidos 6A: iterar pedidos **secuencialmente** adquiriendo `FOR UPDATE` antes de idempotencia y reservando stock antes de aceptar; errores técnicos de RPC marcan `failed` (sin spam Telegram); **jamás auto-rechazar** por falta de stock ni reprocesar `manual_resolved`; al inyectar en WooCommerce, cerrar reserva + actualizar `products.stock_quantity` atómicamente vía `commit_marketplace_order_reservations()`.

## Comando `node --test`
```bash
node --test src/lib/marketplaces/configDiff.test.ts src/lib/marketplaces/productOverrides.test.ts src/lib/marketplaces/mirakl/pricing.test.ts src/lib/marketplaces/mirakl/eanWaterfall.test.ts src/lib/marketplaces/mirakl/offerCsv.test.ts src/lib/marketplaces/mirakl/mediamarktCsv.test.ts src/lib/marketplaces/mirakl/categoryTree.test.ts src/lib/marketplaces/idealo/feedBuilder.test.ts src/lib/marketplaces/idealo/clickTracker.test.ts src/lib/marketplaces/kuantokusta/feedBuilder.test.ts src/lib/marketplaces/orders/orderNormalizer.test.ts src/lib/marketplaces/orders/orderEngineCore.test.ts
```
