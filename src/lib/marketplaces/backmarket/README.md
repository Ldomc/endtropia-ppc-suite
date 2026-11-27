# Isla BackMarket (M12 · `src/lib/marketplaces/backmarket/`)

## Propósito
Conector aislado multitienda para BackMarket: generación de CSV de 20 columnas por mercado UE (`POST /ws/listings`), polling de tareas (`GET /ws/tasks/{id}`) y sincronización/aceptación de pedidos (`GET /ws/orders`, `POST /ws/orders/{id}/` con `new_state: 2`).

## Archivos clave
- `types.ts`: estados oficiales (`9,0,1,2,3`), 13 mercados UE, `CATEGORY_MAP`, Zod y diff de UI.
- `csvBuilder.ts`: constructor puro de CSV 20 columnas con enums localizados, comisión neta `PVP / (1 - pct/100)` y reservas de stock.
- `client.ts`: cliente HTTP `https://www.backmarket.fr` con `Authorization: Basic` y `User-Agent`.
- `orderAdapter.ts`: normalizador puro y `BackMarketOrderAdapter` para el motor de pedidos Fase 6A.
- `syncExecutor.ts`: orquestador fail-closed (`store_modules.marketplace_backmarket`) + polling `/ws/tasks/{id}`.

## Tablas / Endpoints
- Tablas: `store_modules` (`marketplace_backmarket`), `store_marketplace_configs`, `store_marketplace_credentials` (solo admin), `product_channel_overrides`, `stock_reservations`, `marketplace_orders`.
- Endpoints: `/api/stores/[id]/marketplaces/backmarket/{config,conditions,sync,status}`.

## Invariantes (NO romper)
- Cero fallbacks silenciosos: un `pa_estado` sin mapear (`{9,0,1,2,3}`) o producto sin `category_id` se omite.
- Cero secretos en repo y `enabled = false` por defecto para proteger el freeze de `movilines`.
- `Authorization: Basic ...` y `User-Agent` salen siempre de `store_marketplace_credentials` / `extra_settings`.

## Comando `node --test`
`node --test src/lib/marketplaces/backmarket/csvBuilder.test.ts`
