# Isla M00 — Capa SQL Nativa & RLS sobre PostgreSQL 16 (`src/lib/db/`)

Cliente SQL parametrizado (`pg`) compatible con la interfaz `{ data, error, count }` y scoping estricto de RLS por transacción.

## Archivos clave
- `pool.ts`: singleton `pg.Pool`, type parsers PostgREST (OIDs 1184/1114/1700/20) y `runWithDbMode()`.
- `sqlCompiler.ts`: compilador SQL puro parametrizado (`WHERE`, `.or()`, `.not("in")`, `UPSERT`, `RPC`) con validación de identificadores.
- `queryExecutor.ts` & `queryBuilder.ts`: ejecución segura y builder encadenable (`from()`, `rpc()`, `single()`, `maybeSingle()`).

## Tablas BD / RPCs conectados
- Bootstrap & tracking: `auth.users`, `auth.sessions`, `auth.uid()`, `public._schema_migrations`.
- Toda consulta/RPC `public.*` heredada de las 27 migraciones ejecutadas por `scripts/db-migrate.mjs`.

## Invariantes (NO romper)
- En modo `"authenticated"`, cada operación ejecuta `BEGIN; SET LOCAL ROLE authenticated; SELECT set_config('app.current_user_id', ..., true); ... COMMIT`.
- Toda columna, tabla, función o argumento RPC debe pasar por `assertIdentifier()` y usar parámetros `$1..$n`.
- Columnas `text[]` (`ean_priority`, `selected_categories`, `gallery_urls`, `p_roles`) se envían como arrays nativos; objetos/`lines_summary` como JSON string.

## Tests nativos
```bash
node --test src/lib/db/queryBuilder.test.ts
```
