# Contrato local — `src/lib/incidents` (Fase 7)

## Propósito
Centro unificado de incidencias y mensajería multi-marketplace: sincroniza hilos Mirakl (`M11`), responde desde el Hub (`M12`), resuelve incidencias de línea (`OR64`) y permite incidencias internas manuales.

## Archivos clave
- `types.ts`: tipos, validaciones Zod, `normalizeMiraklThread()`, `resolveReplyRecipients()`, `computeIncidentSummary()`.
- `miraklInboxClient.ts`: cliente HTTP Mirakl `M11` / `M12` (`multipart/form-data` `message_input`) / `OR64`.
- `incidentSync.ts`: resolución de credenciales Mirakl y sync fail-closed de hilos/mensajes.
- `incidentService.ts`: listado, detalle, respuestas, resolución y tickets manuales.

## Tablas / RPCs / Endpoints
- Tablas: `public.marketplace_threads`, `public.marketplace_messages` (RLS estricto `has_store_role()`).
- Endpoints: `/api/stores/[id]/incidents`, `/api/stores/[id]/incidents/[threadId]{,/reply,/resolve}`.

## Invariantes (NO romper)
- Sync Mirakl es fail-closed: solo lee canales con `store_modules.enabled = true`, `store_marketplace_configs.enabled = true` y credenciales presentes.
- Nunca exponer claves API ni `store_marketplace_credentials` fuera de servidor.

## Comando `node --test`
```bash
node --test src/lib/incidents/incidentCore.test.ts
```
