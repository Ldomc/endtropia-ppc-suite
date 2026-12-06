# Contrato local — `src/lib/incidents` (Fase 7)

## Propósito
Centro unificado de incidencias y mensajería multi-marketplace con adaptadores aislados: Mirakl (`M11`/`M12`/`M13`/`OR43`/`OR64`) y BackMarket SAV (`/ws/sav*`), más tickets internos.

## Archivos clave
- `types.ts`, `replyFiles.ts` & `routeGuard.ts`: tipos, Zod, SLA, validación de adjuntos (≤ 3 MB) y guarda CSRF+RLS+módulo.
- `miraklInboxClient.ts` & `incidentSync.ts`: cliente/sync Mirakl (`resolveMiraklEffectiveBaseUrl`, `persistNormalizedThread`).
- `backmarketSavClient.ts`, `backmarketSavNormalizer.ts` & `backmarketSync.ts`: cliente/sync aislado BackMarket SAV (`GET /ws/sav*`, `POST /msg`, `POST /note`).
- `incidentService.ts` & `incidentChannels.ts`: enrutamiento de respuestas (con adjuntos), cierres, descargas y sync multi-canal.

## Tablas / RPCs / Endpoints
- Tablas: `public.marketplace_threads`, `public.marketplace_messages`, `public.store_modules` (`incident_center`).
- Endpoints: `/api/stores/[id]/incidents*`, `/api/cron/sync-incidents`.

## Invariantes (NO romper)
- Aislamiento estricto: `miraklInboxClient.ts` y `backmarketSavClient.ts` nunca comparten lógica HTTP; un fallo de uno no bloquea al otro.
- Gating fail-closed (`incident_center = true`), `assertSameOriginMutation()` y verificación previa del `attachmentId` en descarga.

## Comando `node --test`
```bash
node --test src/lib/incidents/incidentCore.test.ts
```
