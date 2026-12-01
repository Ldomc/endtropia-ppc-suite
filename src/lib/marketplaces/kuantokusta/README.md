# Isla KuantoKusta (`src/lib/marketplaces/kuantokusta/`)

## Propósito
Feed XML privado `hash32` para KuantoKusta con cálculo de comisión neta según plan (`MKP`/`DUO`), recargo opcional `+1% BNPL`, `IVA sobre comisión %`, herencia de categorías y soporte `id_suffix`.

## Archivos clave
- `types.ts`: `kuantoKustaConfigInputSchema`, `KK_REFERENCE_RATES`, `computeEffectiveKuantoKustaPct()` y `parseKuantoKustaFeedFilename()`.
- `feedBuilder.ts`: generador XML `<products><product>` reutilizando `calculateOfferPrice()`, `resolveOfferEan()` y `resolveCategoryMarkupPct()` desde `../shared/`.
- `feedServer.ts`: servidor `serveKuantoKustaXmlFeed()` con Capability URL `hash32`, `timingSafeEqual` y paginación de productos.

## Tablas/RPCs/Endpoints
- BD/RPCs: `store_modules` (`marketplace_kuantokusta`), `store_marketplace_configs` (`extra_settings.kms_environment`), `store_marketplace_credentials` (`api_key` `hash32` + `secondary_api_key` KMS), `products`, `product_channel_overrides`, `stock_reservations`, `get_store_categories()`.
- Endpoints: `/api/feeds/kuantokusta/[feedFile]`, `/api/stores/[id]/marketplaces/kuantokusta/{config,conditions,preview,kms-test}`, `/api/stores/[id]/marketplaces/orders/kuantokusta-cancel`.

## Invariantes (NO romper)
- Fórmula `tasaEfectiva = (tasaBase + recargoBnpl) * (1 + ivaComision/100)` y gross-up `PVP / (1 - tasaEfectiva/100)`.
- `hash32` verificado con `timingSafeEqual` (`401` uniforme); `secondary_api_key` KMS aislada en servidor; cero fallback si `pa_estado` falta.

## Comando `node --test`
`node --test src/lib/marketplaces/kuantokusta/feedBuilder.test.ts`
