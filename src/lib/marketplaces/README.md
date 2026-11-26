# Isla M10/M11 — Motor Marketplaces, Mirakl & Feeds XML (`src/lib/marketplaces/`)

Registro modular de canales Mirakl (`pccomponentes`, `mediamarkt`, `worten`) y comparadores/feeds XML privados con `hash32` (`idealo`, `kuantokusta`), cálculo de precios por comisión neta, cascada de EANs y herencia de categorías.

## Archivos clave
- `registry.ts`, `channelCatalog.ts` & `configDiff.ts`: registro Mirakl, catálogo UX 3 niveles y diff puro de cambios sin guardar.
- `mirakl/pricing.ts`: **estándar universal de comisión neta** (`PVP / (1 - tasaEfectiva/100)`, tope `95%`) + redondeos `.95`/`.99` reutilizado por todos los marketplaces.
- `mirakl/categoryTree.ts` & `mirakl/eanWaterfall.ts`: herencia Padre → Subcategorías y resolución prioritaria GTIN (`8/12/13/14`).
- `mirakl/csvBuilder.ts`, `mirakl/client.ts` & `mirakl/syncExecutor.ts`: CSV RFC 4180 (`;`, CRLF) y ciclo `OF01`/`OF02`/`OF03` + cron.
- `idealo/{types,feedBuilder,feedServer,clickTracker}.ts` *(5B-2)*: XML Idealo `hash32`, Click Tracker `/c/idealo/*` y auditoría forense CPC vía RPC.
- `kuantokusta/{types,feedBuilder,feedServer}.ts` *(5B-3)*: XML KuantoKusta `hash32` con tarifas `MKP`/`DUO`, recargo opcional `+1% BNPL` + `IVA comisión`, `id_suffix` opcional (vacío por defecto) y herencia de categorías (`% Nuevo` vs `% Reacond.`).

## Tablas BD / Endpoints conectados
- Tablas/RPCs: `store_marketplace_configs`, `store_marketplace_credentials` (`REVOKE ALL`), `channel_clicks`, `get_channel_click_audit()`, `products`, `product_channel_overrides`, `stock_reservations`, `store_modules`.
- Mirakl: `/api/stores/[id]/marketplaces/[channel]/{config,conditions,sync,status,error-report}`, `/api/cron/sync-marketplaces`.
- Idealo: `/api/feeds/idealo/[feedFile]`, `/c/idealo/[storeSlug]/[productId]`, `/api/stores/[id]/marketplaces/idealo/{config,conditions,clicks}`.
- KuantoKusta: `/api/feeds/kuantokusta/[feedFile]`, `/api/stores/[id]/marketplaces/kuantokusta/{config,conditions}`.

## Invariantes (NO romper)
- Claves API y `feed_token` (`hash32` obligatorio con `timingSafeEqual` y `401` uniforme) solo en `store_marketplace_credentials` vía `createAdminClient()`.
- Queries bajo `admin` siempre filtradas con `.eq("store_id", storeId)`.
- Fórmula estándar de cobertura de comisión en cualquier integración futura: `tasaEfectiva = (tasaBase + recargos) * (1 + ivaComision/100)` pasada a `calculateOfferPrice()` (`PVP / (1 - tasaEfectiva/100)`).
- Un `pa_estado` vacío o sin mapear (Mirakl, Idealo, KuantoKusta) **nunca** cae a `Nuevo`/`NEW`: se omite del feed.
- El Click Tracker `/c/idealo/[storeSlug]/[productId]` valida host destino (anti-Open-Redirect) y persiste vía `after()`.

## Tests nativos
```bash
node --test src/lib/marketplaces/configDiff.test.ts src/lib/marketplaces/mirakl/pricing.test.ts src/lib/marketplaces/mirakl/eanWaterfall.test.ts src/lib/marketplaces/mirakl/offerCsv.test.ts src/lib/marketplaces/mirakl/categoryTree.test.ts src/lib/marketplaces/idealo/feedBuilder.test.ts src/lib/marketplaces/idealo/clickTracker.test.ts src/lib/marketplaces/kuantokusta/feedBuilder.test.ts
```
