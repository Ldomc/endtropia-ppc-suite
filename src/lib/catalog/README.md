# Isla M05 — Catálogo Maestro PIM (`src/lib/catalog/`)

Normalización de productos WooCommerce, prevención de bucles de sincronización mediante hash SHA-256 determinista y mapeo de atributos/EANs.

## Archivos clave
- `productMappers.ts`: `sanitizeCatalogItem()` (limpieza HTML, SKU sintético `WC-<id>`, validación `sale_price < regular_price`, preservación de `categories`, `channel_eans` y `pa_*`).
- `contentHash.ts`: `computeProductContentHash()` (SHA-256 sobre precios, stock y estado para evitar ecos).
- `channelBadges.ts`: formateo y estilos de pills compactos (`BM · OK`, `Pc · Err`, etc.) para la columna única `Canales`.

## Tablas BD / Endpoints conectados
- Tablas: `public.products`, `public.product_channel_overrides`, `public.product_channel_states`, `public.stock_reservations`.
- RPCs: `public.upsert_products_batch`, `public.get_store_categories`.
- Rutas: `/api/stores/[id]/products`, `/api/stores/[id]/products/[productId]`, `/api/stores/[id]/products/[productId]/overrides`, `/api/stores/[id]/sync-catalog`, `/api/stores/[id]/categories`.

## Invariantes (NO romper)
- Unicidad estricta por `(store_id, woo_product_id)`; `sku` es índice no único (tiendas reales pueden repetir SKU).
- Toda escritura hacia WooCommerce envía `X-Sync-Origin: hub` para que el plugin no dispare webhook de retorno.

## Tests nativos
```bash
node --test src/lib/catalog/contentHash.test.ts src/lib/catalog/productMappers.test.ts src/lib/catalog/channelBadges.test.ts
```
