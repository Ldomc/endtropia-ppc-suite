# Isla 6B — Radar de Conciliación Semántica de Stock y Títulos (`src/lib/reconciliation/`)

## Propósito
Auditoría pasiva multi-tenant que detecta descuadres de `stock_quantity`/`stock_status`, sobreventa por reservas activas, reservas caducadas (`stock_reservations`), contradicciones semánticas entre título y atributos (`GB`/`TB`, `Nuevo`/`Reacondicionado`), falta de SKU/EAN y errores de canal, además de permitir liberar reservas caducadas sin tocar APIs externas.

## Archivos clave
- `types.ts`: tipos del informe, hallazgos por severidad/categoría y resúmenes de reservas.
- `semanticAudit.ts`: motor puro (0 I/O) `extractStorageGb()`, `detectTitleConditionIntent()` y `analyzeStoreReconciliation()`.
- `reconciliationService.ts`: cargador RLS-scoped paginado `runStoreStockReconciliation()`.

## Tablas/RPCs/Endpoints
- Tablas: `products`, `product_channel_overrides`, `stock_reservations`, `store_modules` (`stock_reconciliation`).
- Rutas: `GET /api/stores/[id]/reconciliation`, `POST /api/stores/[id]/reconciliation/release`, página `/reconciliation`.

## Invariantes (NO romper)
- Auditoría 100% pasiva: jamás dispara llamadas de escritura hacia WooCommerce ni marketplaces externos.
- `"como nuevo"` se clasifica como `"refurbished"`, nunca `"new"`.
- `POST .../release` valida CSRF (`assertSameOriginMutation()`), rol `owner|admin` y filtra siempre por `.eq("store_id", storeId).eq("status", "reserved")`.

## Comando `node --test`
```bash
node --test src/lib/reconciliation/semanticAudit.test.ts
```
