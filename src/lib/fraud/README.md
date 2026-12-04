# Isla M04 — Centinela Antifraude y Rescate Comercial (`src/lib/fraud/`)

Detección determinista de fraude por clustering de identidad, puntuación Trust Score de 7 vectores y priorización de rescate comercial.

## Archivos clave
- `identityMatching.ts`: normalización NFD (sin tildes/mayúsculas) y señales de coincidencia (DNI, teléfono, email, IP, dirección).
- `fraudRadar.ts`: radar global de 4 reglas (incluyendo multi-identidad por teléfono e IP pública y ataques de ráfagas).
- `fraudAuditor.ts`: auditoría forense de 7 vectores y penalización por ráfagas rápidas (`< 60s`, `>= 3` intentos).
- `orderTrust.ts`: cálculo reactivo de Trust Score (verde/ámbar/rojo) para tabla de operaciones.

## Tablas BD / Endpoints conectados
- Tablas/RPCs: `public.orders` (`lead_status` incluye `'fraud'`), `public.find_order_forensic_candidates()` (bajo RLS).
- Rutas: `/api/orders/[id]/forensics`, `/api/orders/[id]/crm`, vistas `/fraud` y `/orders` (tab Rescate).

## Invariantes (NO romper)
- Antifraude y Rescate Comercial excluyen pedidos originados en marketplaces (`isMarketplaceOriginOrder()`) y excluyen leads `fraud`/`discarded` de la cola de rescate.
- Rescate comercial acotado a ventana caliente (periodo activo); forense pesado siempre bajo demanda (lazy).
- Multi-identidad evalúa tanto teléfono como IP pública; ráfagas `< 60s` penalizan incluso si coincide el DNI.

## Tests nativos
```bash
node --test src/lib/fraud/fraudAuditor.test.ts src/lib/fraud/orderTrust.test.ts
```
