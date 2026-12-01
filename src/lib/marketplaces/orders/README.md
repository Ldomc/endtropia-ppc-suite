# Isla Motor de Pedidos & Auto-Aceptación (`src/lib/marketplaces/orders/`)

## Propósito
Motor secuencial multi-canal (`order_auto_accept`) para ingesta, reserva atómica de stock previa a la aceptación en marketplace (Mirakl `OR11`/`OR21`, KuantoKusta KMS, BackMarket `/ws/orders`), inyección idempotente en WooCommerce y alertas por falta de stock.

## Archivos clave
- `types.ts`, `settings.ts`, `miraklChannelMeta.ts`, `miraklTypes.ts`: modelos normalizados, reglas por canal y metadatos de 9 canales Mirakl.
- `miraklAdapter.ts`, `kuantoKustaAdapter.ts` & `orderAdapters.ts`: adaptadores y factoría fail-closed por `store_modules` + credenciales.
- `orderNormalizer.ts`, `orderEngineCore.ts` & `orderEngine.ts`: máquina de estados (`pending_acceptance` → `accepted` → `woo_synced` / `insufficient_stock` / `manual_resolved`).
- `wooPayloadBuilder.ts` & `wooOrderInjector.ts`: inyección `order-create` WP v3.6.1 y alertas HTML Telegram.

## Tablas/RPCs/Endpoints
- BD/RPCs: `marketplace_orders`, `stock_reservations`, `reserve_stock_for_marketplace_order()`, `commit_marketplace_order_reservations()`, `store_modules` (`order_auto_accept`), `store_integrations`.
- Endpoints: `/api/cron/process-orders`, `/api/stores/[id]/marketplaces/orders{,/config,/kuantokusta-cancel}`.

## Invariantes (NO romper)
- Reservar stock atómicamente (`FOR UPDATE`) **antes** de aceptar en API; rollback a `released` si falla la aceptación; rechazo **siempre manual** en `insufficient_stock` (y en KK vía `PATCH /api/kms/orders/{id}/cancel`).
- En KuantoKusta KMS, normalizar `WaitingApproval` (sin espacio) y respetar `HTTP 429` (`Retry-After`) + entorno `kms_environment` (`prod`/`test`).
- Proteger `manual_resolved` frente a re-procesado cron; commit sincronizado de stock tras inyectar en WooCommerce.

## Comando `node --test`
`node --test src/lib/marketplaces/orders/orderNormalizer.test.ts src/lib/marketplaces/orders/orderEngineCore.test.ts`
