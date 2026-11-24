# Isla Ingesta — Webhooks y Upsert Idempotente (`src/lib/ingest/`)

Recepción, validación Zod y persistencia atómica de eventos entrantes de pedidos y productos desde WooCommerce / n8n.

## Archivos clave
- `ordersIngest.ts`: `incomingOrderSchema` (`z.coerce.number()` para strings PHP) y `buildOrderUpsertRow()`.
- `upsertOrders.ts`: invocación de `public.upsert_orders_batch` con `createInsForgeAdminClient()`.
- `productsIngest.ts`: normalización de payloads unitarios/lotes y validación Zod para `/api/ingest/products`.

## Tablas BD / Endpoints conectados
- Tablas/RPCs: `public.orders`, `public.products`, `public.upsert_orders_batch`, `public.upsert_products_batch`.
- Rutas: `POST /api/ingest/orders`, `POST /api/ingest/products`.

## Invariantes (NO romper)
- `conversion_update` jamás sobrescribe `first_platform`, `last_platform`, UTMs ni `lead_status` existentes.
- Autenticación siempre en servidor con comparación temporal segura (`timingSafeEqual`) y rechazo de ecos `X-Sync-Origin: hub`.

## Tests nativos
```bash
node --test src/lib/ingest/ordersIngest.test.ts src/lib/ingest/productsIngest.test.ts
```
