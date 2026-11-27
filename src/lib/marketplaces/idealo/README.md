# Isla Idealo CPC (`src/lib/marketplaces/idealo/`)

## Propósito
Generación en tiempo real del feed XML `<products><product>` para Idealo y Click Tracker CPC forense (`/c/idealo/...`) con detección de bots, ráfagas sospechosas, fuga en stock 0 y cruce de ROAS por producto.

## Archivos clave
- `types.ts`: esquemas Zod (`idealoConfigInputSchema`, `idealoExtraSettingsSchema`), `IdealoClickAuditSummary` y matching de condición.
- `feedBuilder.ts`: generador XML UTF-8 con umbral de envío gratis, recorte de título tras `" - "`, stock neto y EAN `ean_idealo`.
- `feedServer.ts`: servidor `serveIdealoXmlFeed()` con Capability URL `hash32` y `timingSafeEqual`.
- `clickTracker.ts`: `isLikelyBot()`, `classifyRefererSource()`, `detectDeviceType()`, `buildSafeProductRedirectUrl()` y agregador CPC.

## Tablas/RPCs/Endpoints
- BD/RPCs: `channel_clicks`, `get_channel_click_audit()`, `store_modules` (`marketplace_idealo`), `store_marketplace_configs`, `store_marketplace_credentials`.
- Endpoints: `/api/feeds/idealo/[feedFile]`, `/c/idealo/[storeSlug]/[productId]`, `/api/stores/[id]/marketplaces/idealo/{config,conditions,clicks}`.

## Invariantes (NO romper)
- Anti-Open-Redirect estricto contra dominios autorizados de la tienda; registro de clic no bloqueante vía `after()`.
- `free_shipping_threshold_eur > 0` para envío gratis; `hash32` obligatorio con `401` uniforme anti-enumeración; cero fallback a `NEW`.

## Comando `node --test`
`node --test src/lib/marketplaces/idealo/feedBuilder.test.ts src/lib/marketplaces/idealo/clickTracker.test.ts`
