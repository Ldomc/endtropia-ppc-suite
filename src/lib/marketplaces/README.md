# Isla M10/M11 — Motor Marketplaces, Mirakl & Feeds XML (`src/lib/marketplaces/`)

## Propósito
Registro modular de canales Mirakl (`pccomponentes`, `mediamarkt`, `worten`) y feeds XML privados `hash32` (`idealo`, `kuantokusta`), con cálculo de comisión neta, cascada de EANs, herencia de categorías y perfil MediaMarktSaturn (`dual_strike` + `strike-price-type`).

## Archivos clave
- `registry.ts`, `channelCatalog.ts`, `configDiff.ts` & `productOverrides.ts`: registro Mirakl (`moduleKeys`, perfiles CSV `standard`/`mediamarkt`), catálogo UX 3 niveles, diff puro y validación/stock neto de overrides por producto (`5B-4`).
- `mirakl/pricing.ts`, `categoryTree.ts`, `eanWaterfall.ts` & `offerHelpers.ts`: comisión neta `PVP/(1-%)`, herencia Padre → Subcategorías, GTIN (`8/12/13/14`), IVA REBU/21% y lógica `dual_strike`.
- `mirakl/csvBuilder.ts`, `client.ts` & `syncExecutor.ts`: CSV RFC 4180 (`;`, CRLF) estándar 8 cols (PcC) y MediaMarktSaturn (`state`, `canon`, `tipo-iva`, `strike-price-type`, `discount-price`) + `OF01`/`OF02`/`OF03`.
- `idealo/{types,feedBuilder,feedServer,clickTracker}.ts` *(5B-2)* y `kuantokusta/{types,feedBuilder,feedServer}.ts` *(5B-3)*: feeds XML `hash32`, Click Tracker CPC y tarifas `MKP`/`DUO`.

## Tablas/RPCs/Endpoints
- BD/RPCs: `store_marketplace_configs`, `store_marketplace_credentials` (`REVOKE ALL`), `channel_clicks`, `get_channel_click_audit()`, `products`, `product_channel_overrides`, `stock_reservations`, `store_modules`.
- Endpoints: `/api/stores/[id]/marketplaces/[channel]/{config,conditions,sync,status,error-report}`, `/api/stores/[id]/products/[productId]/overrides`, `/api/cron/sync-marketplaces`, `/api/feeds/{idealo,kuantokusta}/[feedFile]`, `/c/idealo/[storeSlug]/[productId]`.

## Invariantes (NO romper)
- Secretos (`api_key`, `feed_token` `hash32` con `timingSafeEqual` y `401` uniforme) solo en `store_marketplace_credentials` vía `createAdminClient()`, filtrados con `.eq("store_id", storeId)` y comprobando siempre `{ error }` en `upsert`.
- Gobernanza `store_modules` estricta **fail-closed** (`marketplace_*`) y `get_store_categories(uuid)` como `SECURITY INVOKER` bajo RLS de `products`.
- Comisión neta universal: `tasaEfectiva = (tasaBase + recargos) * (1 + ivaComision/100)` vía `calculateOfferPrice()`.
- `pa_estado` vacío o sin mapear **nunca** cae a `Nuevo`/`NEW` ni usa `attrs.condition`: se omite del feed/CSV (matching case-insensitive compartido vía `findMiraklConditionMapping`).
- En `dual_strike` (MediaMarkt), nunca emitir `discount-price >= price`; PcComponentes mantiene sus 8 columnas estándar intactas.
- En Idealo y KuantoKusta, el envío gratis exige `free_shipping_threshold_eur > 0`; Click Tracker `/c/idealo/*` valida host destino (anti-Open-Redirect), filtra `channel_key = 'idealo'` y persiste vía `after()`.
- Overrides por producto (`5B-4`): verificar siempre propiedad de `product_id` en `store_id` antes de escribir; eliminar fila en `product_channel_overrides` cuando vuelve a defaults PIM y omitir `custom_title` en canales Mirakl.

## Comando `node --test`
```bash
node --test src/lib/marketplaces/configDiff.test.ts src/lib/marketplaces/productOverrides.test.ts src/lib/marketplaces/mirakl/pricing.test.ts src/lib/marketplaces/mirakl/eanWaterfall.test.ts src/lib/marketplaces/mirakl/offerCsv.test.ts src/lib/marketplaces/mirakl/mediamarktCsv.test.ts src/lib/marketplaces/mirakl/categoryTree.test.ts src/lib/marketplaces/idealo/feedBuilder.test.ts src/lib/marketplaces/idealo/clickTracker.test.ts src/lib/marketplaces/kuantokusta/feedBuilder.test.ts
```
