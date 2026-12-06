# Contrato local — `src/lib/storage` (Fase 8A / M08)

## Propósito
Almacenamiento privado Cloudflare R2 BYOS por tienda con firma AWS Signature V4 pura (`node:crypto`, cero AWS SDK) para evidencias postventa y futuro PIM Offload.

## Archivos clave
- `types.ts`: validación Zod (`account_id` 32 hex, `bucket_name`), allowlist MIME (sin SVG/HTML), topes 10 MB / 80 MB y plantillas XML CORS/Lifecycle.
- `r2Signer.ts`: `signR2Request()`, `signR2PresignedPutUrl()` (exige `x-amz-checksum-sha256`) y `signR2PresignedGetUrl()` (`attachment`).
- `r2Service.ts`: lectura enmascarada, guardado y verificación E2E (`PUT`/`HEAD`/`GET`/`DELETE` + `PutBucketCors` + `PutBucketLifecycleConfiguration`).

## Tablas / RPCs / Endpoints
- Tabla: `public.store_storage_configs` (`REVOKE ALL` para `PUBLIC, anon, authenticated`).
- Endpoint: `/api/stores/[id]/storage` (`GET`, `PUT`, `POST`, solo `owner`).

## Invariantes (NO romper)
- Nunca aceptar endpoints arbitrarios: construir siempre `https://<accountId>.r2.cloudflarestorage.com`.
- Prohibir `image/svg+xml` y `text/html`; nunca exponer `secret_access_key` fuera de servidor.

## Comando `node --test`
```bash
node --test src/lib/storage/r2Signer.test.ts
```
